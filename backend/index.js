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

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------------- DB Connection ----------------
let db;
(async () => {
  db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Venu@2000',
    database: 'employee_crm'
  });
  console.log('✅ MySQL Connected');
})();

// ---------------- WhatsApp Setup ----------------
let whatsAppReady = false;

// Force new session every time for QR
const client = new Client({
  authStrategy: new LocalAuth({ clientId: "session-" + Date.now() }),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

// Show optimized QR in terminal
client.on('qr', async (qr) => {
  console.clear();
  console.log('\n📱 Scan this QR to connect WhatsApp:\n');

  // Small and perfect square QR
  qrcode.generate(qr, { small: true });

  // Save a smaller PNG (200x200) for backup scanning
  await QRCode.toFile('qr.png', qr, { width: 200 });
  console.log('\n✅ QR saved as qr.png (200x200, easy to scan)\n');
});

client.on('ready', () => {
  whatsAppReady = true;
  const { pushname, wid } = client.info;
  console.log('✅ WhatsApp ready and logged in');
  console.log(`👤 Nick: ${pushname || 'Unknown'}, 📞: +${wid.user}`);
});

client.on('auth_failure', (msg) => console.error('🔒 WhatsApp auth failed:', msg));
client.on('disconnected', (reason) => {
  console.warn(`🔌 WhatsApp disconnected: ${reason}`);
  whatsAppReady = false;
  setTimeout(() => client.initialize(), 5000); // Auto reconnect
});

// Initialize WhatsApp first
console.log('🚀 Initializing WhatsApp client...');
client.initialize().catch(err => console.error('WhatsApp init error:', err));

// ---------------- LOGIN & EMPLOYEES ----------------

// 🔐 Login API
app.post('/api/login', (req, res) => {
  const { userId, password, userType } = req.body;
  const table = userType === 'admin' ? 'admin' : 'employee';
  const idColumn = userType === 'admin' ? 'admin_id' : 'employee_id';

  db.query(
    `SELECT * FROM ${table} WHERE ${idColumn} = ? AND password = ?`,
    [userId, password],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (result.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
      res.json(result[0]);
    }
  );
});

// 🔐 Change Admin Password
app.post('/api/change-password', (req, res) => {
  const { userId, newPassword } = req.body;
  const sql = 'UPDATE admin SET password = ? WHERE admin_id = ?';
  db.query(sql, [newPassword, userId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Update failed' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Admin not found' });
    res.json({ message: 'Password updated successfully' });
  });
});

// Get All Employees
app.get('/api/employees', (req, res) => {
  db.query('SELECT * FROM employees', (err, result) => {
    if (err) return res.status(500).json({ error: 'Error fetching employees' });
    res.json(result);
  });
});

// Get Employees by Department
app.get('/api/employees/department/:dept', (req, res) => {
  const department = req.params.dept;
  db.query('SELECT * FROM employees WHERE department = ?', [department], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error fetching department employees' });
    res.json(result);
  });
});

// Employee Login
app.post('/api/employee/login', (req, res) => {
  const { employee_id, password } = req.body;
  db.query(
    'SELECT * FROM employees WHERE employee_id = ? AND password = ?',
    [employee_id, password],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
      res.json(results[0]);
    }
  );
});

// Reset Employee Password
app.put('/api/employee/reset-password', (req, res) => {
  const { employee_id, newPassword } = req.body;

  if (!employee_id || !newPassword) {
    return res.status(400).json({ message: 'Missing employee_id or newPassword' });
  }

  db.query(
    'UPDATE employees SET password = ? WHERE employee_id = ?',
    [newPassword, employee_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Employee ID not found' });
      res.json({ message: 'Password updated successfully' });
    }
  );
});

// ---------------- CUSTOMERS ----------------

// 📋 Get All Customer Contacts
app.get('/api/customers', (req, res) => {
  db.query('SELECT * FROM customer_contacts', (err, results) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(results);
  });
});

// Update Customer Contact Status
app.put('/api/customers/:id', (req, res) => {
  const { contacted, demo_waiting, status , final_status } = req.body;
  const { id } = req.params;

  const sql = `
    UPDATE customer_contacts 
    SET contacted = ?, demo_waiting = ?, status = ? , final_status = ?
    WHERE id = ?
  `;

  db.query(sql, [contacted, demo_waiting, status,final_status, id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Update failed' });
    res.json({ message: 'Customer updated successfully' });
  });
});

// ---------------- Email Setup ----------------
const EMAIL_USER = 'vvenukumar76@gmail.com';
const EMAIL_PASS = 'trss sjee sadd glhz';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS }
});



// ---------------- SEND ALERT ----------------
app.post('/api/send-alert', async (req, res) => {
  const { name, email, contact_no } = req.body;

  if (!name || (!email && !contact_no)) {
    return res.status(400).json({ error: 'Name and at least one contact required' });
  }

  const subject = 'Invitation to Join Demo – School Management Services';

  // WhatsApp Plain Text Message (Complete)
  const whatsappMessage = `Dear Sir/Madam,

Greetings from TAGSOLNOVA LLP!

We would like to invite you to a brief online demo of our advanced School Management System, including features like student performance tracking, report card automation, and smart ID card generation.

🔗 Google Meet Link: https://meet.google.com/abc-defg-hij
🌐 Website: https://nova.tagsol.tech/
🕒 Duration: Approx. 15–20 minutes

The demo will give you a clear idea of how our solutions can simplify and modernize your school’s operations. We would be honored to present this to you and hear your feedback.

Please let us know your preferred time, or feel free to join directly using the above Meet link.

Warm regards,
Meruva Madhuri
TAGSOLNOVA LLP
📞 +91-9849816717
📧 mmadhuri@tagsol.tech
🌐 https://nova.tagsol.tech/`;

  // Email HTML Message (Complete with top image and bottom info)
  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; color: #333; background: #f9f9f9; padding: 20px;">
    <div style="text-align:center; margin-bottom: 20px;">
      <img src="https://nova.tagsol.tech/static/media/logo2.3939910885f1691a454e.png" 
           alt="TAGSOLNOVA Demo" 
           style="width: 100%; max-width: 600px; border-radius: 8px;">
    </div>

    <h2 style="color: #0e9687;">Invitation to Join Demo – School Management Services</h2>

    <p>Dear Sir/Madam,</p>
    <p>Greetings from <b>TAGSOLNOVA LLP!</b></p>

    <p>
      We would like to invite you to a brief online demo of our advanced 
      <b>School Management System</b>, including features like:
    </p>
    <ul>
      <li>Student performance tracking</li>
      <li>Report card automation</li>
      <li>Smart ID card generation</li>
    </ul>

    <p>
      🔗 <b>Google Meet Link:</b> 
      <a href="https://meet.google.com/abc-defg-hij">Join Demo</a><br>
      🌐 <b>Website:</b> 
      <a href="https://nova.tagsol.tech/">https://nova.tagsol.tech/</a><br>
      🕒 <b>Duration:</b> Approx. 15–20 minutes
    </p>

    <p>
      The demo will give you a clear idea of how our solutions can simplify and modernize 
      your school’s operations. We would be honored to present this to you and hear your feedback.
    </p>

    <p>Please let us know your preferred time, or feel free to join directly using the above Meet link.</p>

    <p>Warm regards,<br>
    <b>Meruva Madhuri</b><br>
    TAGSOLNOVA LLP<br>
    📞 +91-9849816717<br>
    📧 mmadhuri@tagsol.tech<br>
    🌐 <a href="https://nova.tagsol.tech/">https://nova.tagsol.tech/</a>
    </p>
  </div>
  `;

  try {
    // 1️⃣ Send Email
    let emailStatus = 'not sent';
    if (email) {
      await transporter.sendMail({
        from: `"TAGSOLNOVA LLP" <${EMAIL_USER}>`,
        to: email,
        subject,
        html: htmlMessage
      });
      emailStatus = 'sent';
      console.log(`✉️ Email sent to ${email}`);
    }

    // 2️⃣ Send WhatsApp
    let whatsappStatus = 'not sent';
    if (contact_no) {
      try {
        let retries = 0;
        while (!whatsAppReady && retries < 10) {
          console.log(`⏳ Waiting for WhatsApp ready... Retry ${retries + 1}`);
          await new Promise(r => setTimeout(r, 1000));
          retries++;
        }

        if (!whatsAppReady) throw new Error('WhatsApp not ready');

        let digits = contact_no.replace(/\D/g, '');
        if (digits.length === 10) digits = '91' + digits;

        const chatId = digits + '@c.us';
        const valid = await client.isRegisteredUser(chatId);
        if (!valid) throw new Error('Not a valid WhatsApp number');

      await client.sendMessage(chatId, whatsappMessage.replace(/\n/g, '\r\n'));
        whatsappStatus = 'sent';
        console.log(`📱 WhatsApp sent to ${digits}`);
      } catch (err) {
        whatsappStatus = 'fail: ' + err.message;
        console.error(`💥 WhatsApp error: ${err.message}`);
      }
    }

    res.json({ success: true, email: emailStatus, whatsapp: whatsappStatus });

  } catch (e) {
    console.error(`💥 Alert send error: ${e.message}`);
    res.status(500).json({ error: e.message });
  }
});

// ---------------- SEND MEETING INVITE (Email + WhatsApp) ----------------
  app.post('/api/send-meeting-invite', async (req, res) => {
  const { team, title, date, time, duration, meetLink } = req.body;

  // 1️⃣ Validate required fields
  if (!team || !meetLink || !date || !time) {
    return res.status(400).json({ error: 'Team, Meet Link, Date, and Time are required' });
  }

  // 2️⃣ Map frontend team -> DB department
  const departmentMap = {
    development: 'Development Team',
    marketing: 'Marketing Team',
    interns: 'intern Team', // ✅ matches DB
    qa: 'QA Team',
    management: 'Management Team'
  };

  const department = departmentMap[team];
  if (!department) return res.status(400).json({ error: 'Invalid team selected' });

  // 3️⃣ Fetch team members from DB
  db.query(
    'SELECT name, email, phone_no AS phone FROM employees WHERE department = ?',
    [department],
    async (err, members) => {
      if (err) {
        console.error('DB Fetch Error:', err);
        return res.status(500).json({ error: 'DB fetch failed' });
      }
      if (!members || members.length === 0) {
        return res.status(404).json({ error: 'No members found in this team' });
      }

      const subject = `🗓️ Meeting Scheduled: ${title || 'Project Status Update'}`;

      // Email template function
      const emailTemplate = (memberName) => {
        const meetingId = meetLink && meetLink.includes('/')
          ? meetLink.split('/').pop()
          : 'N/A';

        return `
         <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; background-color:#f9f9f9;">
            <div style="text-align:center; margin-bottom: 20px;">
              <img src="https://nova.tagsol.tech/static/media/logo2.3939910885f1691a454e.png"
                  alt="TAGSOLNOVA" 
                  style="width: 100%; margin-bottom: 10px;"/>
            </div>

            <p>Dear ${memberName || 'Team'},</p>
            <p>
              You are invited to attend a <b>${title || 'Project Status Update Meeting'}</b>, 
              where we will review ongoing tasks, address any challenges, and outline the plans for the upcoming week. 
              Please find the meeting details below:
            </p>

            <table style="width:100%; border-collapse:collapse; margin:20px 0;">
              <tr>
                <th style="background-color:#0e9687; color:white; padding:10px; text-align:left; width:50%;">
                  Date & Time
                </th>
                <th style="background-color:#0e9687; color:white; padding:10px; text-align:left; width:50%;">
                  Meeting Details
                </th>
              </tr>
              <tr>
                <td style="border:1px solid #ddd; padding:10px;">
                  <b>Date:</b> ${date}<br>
                  <b>Time:</b> ${time} IST<br>
                  <b>Duration:</b> ${duration || '30 mins'}
                </td>
                <td style="border:1px solid #ddd; padding:10px;">
                  <b>Meeting Link:</b> <a href="${meetLink || '#'}">Click here to join</a><br>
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
            🌐 <a href="https://nova.tagsol.tech/">https://nova.tagsol.tech/</a>
            </p>
         </div>
        `;
      };

      const results = [];

      // 4️⃣ Loop through all team members
      for (const member of members) {
        const name = member.name || 'Team';
        const email = member.email || '';
        const phone = member.phone || '';
        const result = { name, email, phone, emailStatus: 'not sent', whatsappStatus: 'not sent' };

        // 1️⃣ Send Email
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

        // 2️⃣ Send WhatsApp
        if (phone) {
          try {
            // Generate WhatsApp message per member
            const whatsappMessage = `Dear ${name},

You are invited to attend *${title || 'Project Status Update Meeting'}*, 
where we will review ongoing tasks, address any challenges, and outline the plans for the upcoming week.

📅 Date: ${date}
⏰ Time: ${time} IST
⏳ Duration: ${duration || '30 mins'}
🔗 Meeting Link: ${meetLink}

*Agenda:*
• Progress updates from all team members
• Discussion of current blockers or challenges
• Planning next week's goals

Please be available on time and come prepared with your updates.

Best regards,  
*Navya*  
TAGSOLNOVA LLP  
📞 +91-9849816717  
🌐 https://nova.tagsol.tech/`;

            // Wait for WhatsApp to be ready (max 10s)
            let retries = 0;
            while (!whatsAppReady && retries < 10) {
              console.log(`⏳ Waiting for WhatsApp ready... Retry ${retries + 1}`);
              await new Promise(r => setTimeout(r, 1000));
              retries++;
            }

            if (!whatsAppReady) throw new Error('WhatsApp not ready');

            let digits = phone.replace(/\D/g, '');
            if (digits.length === 10) digits = '91' + digits;

            const chatId = digits + '@c.us';
            const valid = await client.isRegisteredUser(chatId);
            if (!valid) throw new Error('Not a valid WhatsApp number');

            await client.sendMessage(chatId, whatsappMessage); // ✅ Final
            result.whatsappStatus = 'sent';
            console.log(`📱 WhatsApp sent to ${digits}`);
          } catch (err) {
            result.whatsappStatus = 'fail';
            console.error(`❌ WhatsApp failed for ${phone}: ${err.message}`);
          }
        }

        results.push(result);
      }

      // 5️⃣ Return the summary
      res.json({ success: true, total: results.length, details: results });
    }
  );
});

// PUT /api/employee/update-task-status
app.put("/api/employee/update-task-status", async (req, res) => {
  const { employee_id, task_status } = req.body;
  try {
    await db.query("UPDATE employees SET task_status = ? WHERE employee_id = ?", [task_status, employee_id]);
    res.json({ message: "Task status updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update task status" });
  }
});

// GET /api/admin/employees-tasks
app.get("/api/admin/employees-tasks", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT employee_id, name, task_status FROM employees");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch employees task status" });
  }
});







// ✅ Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log('📡 Waiting for WhatsApp QR to be scanned...');
});

// const express = require('express');
// const mysql = require('mysql2/promise');
// const cors = require('cors');
// const path = require('path');
// const nodemailer = require('nodemailer');

// // WhatsApp
// const qrcode = require('qrcode-terminal');
// const QRCode = require('qrcode');
// const { Client, LocalAuth } = require('whatsapp-web.js');

// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // ---------------- DB Connection ----------------
// let db;

// async function connectDB() {
//   try {
//     db = await mysql.createConnection({
//       host: 'localhost',
//       user: 'root',
//       password: 'Venu@2000',
//       database: 'employee_crm'
//     });
//     console.log('✅ MySQL Connected');
//   } catch (err) {
//     console.error('❌ DB Connection Failed:', err);
//     process.exit(1);
//   }
// }

// // ---------------- WhatsApp Setup ----------------
// let whatsAppReady = false;

// // Force new session every time for QR
// const client = new Client({
//   authStrategy: new LocalAuth({ clientId: "session-" + Date.now() }),
//   puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
// });

// // Show optimized QR in terminal
// client.on('qr', async (qr) => {
//   console.clear();
//   console.log('\n📱 Scan this QR to connect WhatsApp:\n');
//   qrcode.generate(qr, { small: true });
//   await QRCode.toFile('qr.png', qr, { width: 200 });
//   console.log('\n✅ QR saved as qr.png (200x200, easy to scan)\n');
// });

// client.on('ready', () => {
//   whatsAppReady = true;
//   const { pushname, wid } = client.info;
//   console.log('✅ WhatsApp ready and logged in');
//   console.log(`👤 Nick: ${pushname || 'Unknown'}, 📞: +${wid.user}`);
// });

// client.on('auth_failure', (msg) => console.error('🔒 WhatsApp auth failed:', msg));
// client.on('disconnected', (reason) => {
//   console.warn(`🔌 WhatsApp disconnected: ${reason}`);
//   whatsAppReady = false;
//   setTimeout(() => client.initialize(), 5000);
// });

// console.log('🚀 Initializing WhatsApp client...');
// client.initialize().catch(err => console.error('WhatsApp init error:', err));


// // ---------------- LOGIN & EMPLOYEES ----------------

// // 🔐 Admin/Employee Login
// app.post('/api/login', async (req, res) => {
//   const { userId, password, userType } = req.body;
//   const table = userType === 'admin' ? 'admin' : 'employees';
//   const idColumn = userType === 'admin' ? 'admin_id' : 'employee_id';

//   try {
//     const [rows] = await db.query(
//       `SELECT * FROM ${table} WHERE ${idColumn} = ? AND password = ?`,
//       [userId, password]
//     );
//     if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
//     res.json(rows[0]);
//   } catch (err) {
//     console.error('DB error:', err);
//     res.status(500).json({ error: 'DB query failed' });
//   }
// });

// // 🔐 Change Admin Password
// app.post('/api/change-password', async (req, res) => {
//   const { userId, newPassword } = req.body;
//   try {
//     const [result] = await db.query(
//       'UPDATE admin SET password = ? WHERE admin_id = ?',
//       [newPassword, userId]
//     );
//     if (result.affectedRows === 0) return res.status(404).json({ message: 'Admin not found' });
//     res.json({ message: 'Password updated successfully' });
//   } catch (err) {
//     res.status(500).json({ message: 'Update failed' });
//   }
// });

// // Get All Employees
// app.get('/api/employees', async (req, res) => {
//   try {
//     const [rows] = await db.query('SELECT * FROM employees');
//     res.json(rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Error fetching employees' });
//   }
// });

// // Get Employees by Department
// app.get('/api/employees/department/:dept', async (req, res) => {
//   try {
//     const [rows] = await db.query(
//       'SELECT * FROM employees WHERE department = ?',
//       [req.params.dept]
//     );
//     res.json(rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Error fetching department employees' });
//   }
// });

// // Employee Login (for employee portal)
// app.post('/api/employee/login', async (req, res) => {
//   const { employee_id, password } = req.body;
//   try {
//     const [rows] = await db.query(
//       'SELECT * FROM employees WHERE employee_id = ? AND password = ?',
//       [employee_id, password]
//     );
//     if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
//     res.json(rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'DB error' });
//   }
// });

// // Reset Employee Password
// app.put('/api/employee/reset-password', async (req, res) => {
//   const { employee_id, newPassword } = req.body;
//   if (!employee_id || !newPassword) return res.status(400).json({ message: 'Missing fields' });

//   try {
//     const [result] = await db.query(
//       'UPDATE employees SET password = ? WHERE employee_id = ?',
//       [newPassword, employee_id]
//     );
//     if (result.affectedRows === 0) return res.status(404).json({ message: 'Employee not found' });
//     res.json({ message: 'Password updated successfully' });
//   } catch (err) {
//     res.status(500).json({ error: 'Database error' });
//   }
// });

// // PUT /api/employee/update-task-status
// app.put("/api/employee/update-task-status", async (req, res) => {
//   const { employee_id, task_status } = req.body;
//   try {
//     await db.query("UPDATE employees SET task_status = ? WHERE employee_id = ?", [task_status, employee_id]);
//     res.json({ message: "Task status updated successfully" });
//   } catch (err) {
//     res.status(500).json({ error: "Failed to update task status" });
//   }
// });

// // GET /api/admin/employees-tasks
// app.get("/api/admin/employees-tasks", async (req, res) => {
//   try {
//     const [rows] = await db.query("SELECT employee_id, name, task_status FROM employees");
//     res.json(rows);
//   } catch (err) {
//     res.status(500).json({ error: "Failed to fetch employees task status" });
//   }
// });


// // ---------------- Start Server after DB ----------------
// (async () => {
//   await connectDB();

//   const PORT = 5000;
//   app.listen(PORT, () => {
//     console.log(`\n🚀 Server running at http://localhost:${PORT}`);
//     console.log('📡 Waiting for WhatsApp QR to be scanned...');
//   });
// })();
