

require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');

// WhatsApp
const qrcode = require('qrcode-terminal');
const QRCode = require('qrcode');
const { Client, LocalAuth } = require('whatsapp-web.js');

const app = express();

// ---------------- MIDDLEWARE ----------------
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------------- DB Connection ----------------
let db;
(async () => {
  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
       waitForConnections: true,
  connectionLimit: 10,
    });
    console.log('✅ MySQL Connected');
  } catch (err) {
    console.error('❌ MySQL Connection Failed:', err.message);
  }
})();

// ---------------- WhatsApp Setup ----------------
let whatsAppReady = false;

const client = new Client({
  authStrategy: new LocalAuth({ clientId: "session" }), // Persistent session
  puppeteer: {
    headless: false, // ⬅ Set to false first time to see QR
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

client.on('qr', async (qr) => {
  console.log('\n📱 Scan this QR to connect WhatsApp:\n');
  qrcode.generate(qr, { small: true }); // Terminal QR
  await QRCode.toFile('qr.png', qr, { width: 250 }); // Save QR as file
  console.log('✅ QR also saved as qr.png\n');
});

client.on('ready', () => {
  whatsAppReady = true;
  const { pushname, wid } = client.info;
  console.log('✅ WhatsApp ready and logged in');
  console.log(`👤 Nick: ${pushname || 'Unknown'}, 📞: +${wid.user}`);
});

client.on('auth_failure', (msg) => {
  console.error('🔒 WhatsApp auth failed:', msg);
  whatsAppReady = false;
});

client.on('disconnected', (reason) => {
  console.warn(`🔌 WhatsApp disconnected: ${reason}`);
  whatsAppReady = false;
  console.log('♻️ Retrying WhatsApp login in 5s...');
  setTimeout(() => client.initialize(), 5000);
});

// Initialize WhatsApp
console.log('🚀 Initializing WhatsApp client...');
client.initialize().catch(err => console.error('WhatsApp init error:', err));

// ---------------- EMAIL Setup ----------------
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS }
});

// ---------------- UTILS ----------------
function formatPhone(contact_no) {
  if (!contact_no) return null;
  let digits = contact_no.replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  if (digits.startsWith('91') && digits.length === 12) return digits;
  return null;
}

async function sendWhatsAppMessage(phone, message) {
  if (!phone) return 'no number';
  let digits = formatPhone(phone);
  if (!digits) return 'invalid number';

  // Wait for WhatsApp ready (max 10 sec)
  let retries = 0;
  while (!whatsAppReady && retries < 10) {
    console.log(`⏳ Waiting for WhatsApp ready... ${retries + 1}`);
    await new Promise(r => setTimeout(r, 1000));
    retries++;
  }
  if (!whatsAppReady) return 'WhatsApp not ready';

  const chatId = digits + '@c.us';
  const valid = await client.isRegisteredUser(chatId);
  if (!valid) return 'invalid whatsapp';

  await client.sendMessage(chatId, message);
  return 'sent';
}

// ---------------- LOGIN & EMPLOYEES ----------------
app.post('/api/login', async (req, res) => {
  const { userId, password, userType } = req.body;
  const table = userType === 'admin' ? 'admin' : 'employee';
  const idColumn = userType === 'admin' ? 'admin_id' : 'employee_id';

  try {
    const [rows] = await db.query(
      `SELECT * FROM ${table} WHERE ${idColumn} = ? AND password = ?`,
      [userId, password]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

app.post('/api/change-password', async (req, res) => {
  const { userId, newPassword } = req.body;
  try {
    const [result] = await db.query('UPDATE admin SET password = ? WHERE admin_id = ?', [newPassword, userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Admin not found' });
    res.json({ message: 'Password updated successfully' });
  } catch {
    res.status(500).json({ message: 'Update failed' });
  }
});

// Employees
app.get('/api/employees', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM employees');
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error fetching employees' });
  }
});

app.post('/api/employee/login', async (req, res) => {
  const { employee_id, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM employees WHERE employee_id = ? AND password = ?', [employee_id, password]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

app.put('/api/employee/reset-password', async (req, res) => {
  const { employee_id, newPassword } = req.body;
  if (!employee_id || !newPassword) return res.status(400).json({ message: 'Missing fields' });

  try {
    const [result] = await db.query('UPDATE employees SET password = ? WHERE employee_id = ?', [newPassword, employee_id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Employee ID not found' });
    res.json({ message: 'Password updated successfully' });
  } catch {
    res.status(500).json({ error: 'Database error' });
  }
});

// ---------------- CUSTOMERS ----------------
app.get('/api/customers', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM customer_contacts');
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'DB error' });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  const { contacted, demo_waiting, status, final_status } = req.body;
  const { id } = req.params;
  try {
    await db.query(
      `UPDATE customer_contacts SET contacted=?, demo_waiting=?, status=?, final_status=? WHERE id=?`,
      [contacted, demo_waiting, status, final_status, id]
    );
    res.json({ message: 'Customer updated successfully' });
  } catch {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ---------------- SEND ALERT ----------------
app.post('/api/send-alert', async (req, res) => {
  const { name, email, contact_no } = req.body;
  if (!name || (!email && !contact_no)) return res.status(400).json({ error: 'Name and one contact required' });

  const whatsappMessage = `Dear Sir/Madam,\n\nGreetings from TAGSOLNOVA LLP!...`;
  const htmlMessage = `<div style="font-family: Arial">Invitation...</div>`;
  const subject = 'Invitation to Join Demo – School Management Services';

  try {
    // Email
    let emailStatus = 'not sent';
    if (email) {
      await transporter.sendMail({ from: `"TAGSOLNOVA LLP" <${EMAIL_USER}>`, to: email, subject, html: htmlMessage });
      emailStatus = 'sent';
    }

    // WhatsApp
    let whatsappStatus = await sendWhatsAppMessage(contact_no, whatsappMessage);

    res.json({ success: true, email: emailStatus, whatsapp: whatsappStatus });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------------- EMPLOYEE TASK STATUS ----------------
app.put("/api/employee/update-task-status", async (req, res) => {
  const { employee_id, task_status } = req.body;
  try {
    await db.query("UPDATE employees SET task_status = ? WHERE employee_id = ?", [task_status, employee_id]);
    res.json({ message: "Task status updated successfully" });
  } catch {
    res.status(500).json({ error: "Failed to update task status" });
  }
});


app.get("/api/admin/employees-tasks", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT employee_id, name, department, task_status FROM employees");
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Failed to fetch employees task status" });
  }
});

 app.get('/api/employees/department/:dept', async (req, res) => {
  try {
    const department = req.params.dept.trim().toLowerCase(); // normalize input

    const [rows] = await db.query(
      'SELECT * FROM employees WHERE LOWER(department) = ?',
      [department]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: `No employees found in department: ${department}` });
    }

    res.json(rows);
  } catch (error) {
    console.error('Error fetching department employees:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});









// ---------------- SEND MEETING INVITE ----------------
app.post('/api/send-meeting-invite', async (req, res) => {
  const { team, title, date, time, duration, meetLink } = req.body;

  if (!team || !meetLink || !date || !time) {
    return res.status(400).json({ error: 'Team, Meet Link, Date, and Time are required' });
  }

  const departmentMap = {
    development: 'Development Team',
    marketing: 'Marketing Team',
    interns: 'Intern Team',
    qa: 'QA Team',
    management: 'Management Team'
  };

  const department = departmentMap[team.toLowerCase().trim()];
  if (!department) return res.status(400).json({ error: 'Invalid team selected' });

  try {
    const [members] = await db.query(
      'SELECT name, email, phone_no AS phone FROM employees WHERE department = ?',
      [department]
    );

    if (!members || members.length === 0) {
      return res.status(404).json({ error: 'No members found in this team' });
    }

    const subject = `🗓️ Meeting Scheduled: ${title || 'Project Status Update'}`;

    const emailTemplate = (memberName) => {
      const meetingId = meetLink.includes('/') ? meetLink.split('/').pop() : 'N/A';

      return `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; background-color:#f9f9f9;">
          <div style="text-align:center; margin-bottom: 20px;">
            <img src="https://i.ibb.co/dw8WPBv1/email-logo.png" alt="TAGSOLNOVA" style="width: 200px; margin-bottom: 10px;"/>
          </div>

          <p>Dear ${memberName || 'Team'},</p>
          <p>
            You are invited to an <b>${title || 'Project Status Update Meeting'}</b> 
            to discuss ongoing tasks, challenges, and next week's plan. 
            Please find the meeting details below:
          </p>

          <table style="width:100%; border-collapse:collapse; margin:20px 0;">
            <tr>
              <th style="background-color:#0e9687; color:white; padding:10px;">Date & Time</th>
              <th style="background-color:#0e9687; color:white; padding:10px;">Meeting Details</th>
            </tr>
            <tr>
              <td style="border:1px solid #ddd; padding:10px;">
                <b>Date:</b> ${date}<br>
                <b>Time:</b> ${time} IST<br>
                <b>Duration:</b> ${duration || '30 mins'}
              </td>
              <td style="border:1px solid #ddd; padding:10px;">
                <b>Meeting Link:</b> <a href="${meetLink}">Click here to join</a><br>
                <b>Meeting ID:</b> ${meetingId}<br>
               
              </td>
            </tr>
          </table>

          <h3 style="color:#0e9687;">🎯 Agenda:</h3>
          <ul>
            <li>Progress updates from all team members</li>
            <li>Discussion of current blockers or challenges</li>
            <li>Planning next week's goals</li>
          </ul>

          <p>Please be available on time and come prepared with your updates.</p>

          <p>Best regards,<br>
          <b>Navya</b><br>
          TAGSOLNOVA LLP<br>
          📞 +91-9849816717<br>
          🌐 <a href="https://nova.tagsol.tech/">https://nova.tagsol.tech/</a></p>
        </div>
      `;
    };

    const whatsappMessage = `Dear Team,

You are invited to a meeting: ${title || 'Project Status Update'}

📅 Date: ${date}
⏰ Time: ${time} IST
⏳ Duration: ${duration || '30 mins'}
🔗 Meeting Link: ${meetLink}

Agenda:
• Team progress updates
• Current blockers discussion
• Planning next week's goals

Please join on time.`;

    const results = [];

    for (const member of members) {
      const name = member.name || 'Team';
      const email = member.email || '';
      const phone = member.phone || '';
      const result = { name, email, phone, emailStatus: 'not sent', whatsappStatus: 'not sent' };

      // Send Email
      if (email) {
        try {
          await transporter.sendMail({
            from: `"TAGSOLNOVA LLP" <${EMAIL_USER}>`,
            to: email,
            subject,
            html: emailTemplate(name),
          });
          result.emailStatus = 'sent';
          console.log(`✅ Email sent to ${email}`);
        } catch (err) {
          result.emailStatus = 'fail';
          console.error(`❌ Email failed for ${email}: ${err.message}`);
        }
      }

      // Send WhatsApp
      if (phone) {
        try {
          let retries = 0;
          while (!whatsAppReady && retries < 10) {
            console.log(`⏳ Waiting for WhatsApp ready... Retry ${retries + 1}`);
            await new Promise((r) => setTimeout(r, 1000));
            retries++;
          }

          if (!whatsAppReady) throw new Error('WhatsApp not ready');

          let digits = phone.replace(/\D/g, '');
          if (digits.length === 10) digits = '91' + digits;

          const chatId = digits + '@c.us';
          const valid = await client.isRegisteredUser(chatId);
          if (!valid) throw new Error('Not a valid WhatsApp number');

          await client.sendMessage(chatId, whatsappMessage.replace(/\n/g, '\r\n'));
          result.whatsappStatus = 'sent';
          console.log(`📱 WhatsApp sent to ${digits}`);
        } catch (err) {
          result.whatsappStatus = 'fail';
          console.error(`❌ WhatsApp failed for ${phone}: ${err.message}`);
        }
      }

      results.push(result);
    }

    res.json({ success: true, total: results.length, details: results });

  } catch (err) {
    console.error('💥 Meeting invite error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to send invites' });
  }
});


// ---------------- WHATSAPP STATUS ENDPOINT ----------------
app.get('/api/whatsapp-status', (req, res) => {
  res.json({ ready: whatsAppReady });
});



app.get('/api/employees/department/:dept', async (req, res) => {
  try {
    const department = req.params.dept.trim(); // Remove extra spaces
    const [rows] = await db.query('SELECT * FROM employees WHERE department = ?', [department]);

    if (rows.length === 0) {
      return res.status(404).json({ message: `No employees found in department: ${department}` });
    }

    res.json(rows);
  } catch (error) {
    console.error('Error fetching department employees:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// --- Route: fetch all employees (for admin assign page) --
app.get('/api/employees', async (req, res) => {
  try {
    // Adjust column names to match your employees table (here I assume employee_id and name)
    const [rows] = await db.query('SELECT employee_id, name, department FROM employees ORDER BY name');
    res.json(rows || []);
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// --- Route: Assign a task to employee (insert into tasks) ---
app.post('/api/tasks/assign', async (req, res) => {
  try {
    const {
      employee_id,
      employee_name,
      task_title,
      task_description = '',
      task_date = null, // 'YYYY-MM-DD' or null
      task_time = null, // 'HH:MM' or null
      assigned_by = ''
    } = req.body;

    if (!employee_id || !employee_name || !task_title) {
      return res.status(400).json({ success: false, error: 'employee_id, employee_name and task_title are required' });
    }

    const [result] = await db.query(
      `INSERT INTO tasks (employee_id, employee_name, task_title, task_description, task_date, task_time, assigned_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [employee_id, employee_name, task_title, task_description, task_date, task_time, assigned_by]
    );

    res.json({ success: true, insertedId: result.insertId });
  } catch (err) {
    console.error('Error assigning task:', err);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// --- Route: Get tasks for an employee (employee dashboard) ---
app.get('/api/employee/:id/tasks', async (req, res) => {
 
  try {
    const employeeId = req.params.id.toUpperCase();
    const [rows] = await db.query(
      `SELECT id, employee_id, employee_name, task_title, task_description,
              DATE_FORMAT(task_date, '%Y-%m-%d') AS task_date,
              TIME_FORMAT(task_time, '%H:%i') AS task_time,
              status, assigned_by, created_at
       FROM tasks
     WHERE UPPER(employee_id) = ?
       ORDER BY task_date DESC, created_at DESC`,
      [employeeId]
    );
    res.json(rows || []);
  } catch (err) {
    console.error('Error fetching tasks for employee:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// --- Optional: update task status (mark complete) ---
app.post('/api/tasks/:id/status', async (req, res) => {
  try {
    const taskId = req.params.id;
    const { status } = req.body;
    await db.query('UPDATE tasks SET status = ? WHERE id = ?', [status, taskId]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating task status:', err);
    res.status(500).json({ success: false });
  }
});





// ---------------- START SERVER ----------------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log('📡 Waiting for WhatsApp QR to be scanned...');
});
