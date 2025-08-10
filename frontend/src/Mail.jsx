import React from 'react'

const Mail = () => {
  return (
    <>
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; background-color:#f9f9f9;">
    <div style="text-align:center; margin-bottom: 20px;">
      <img src="https://nova.tagsol.tech/static/media/logo2.3939910885f1691a454e.png" 
           alt="TAGSOLNOVA" 
           style="width: 200px; margin-bottom: 10px;"/>
      <h2 style="color:#0e9687;">Unlock your next opportunity</h2>
    </div>

    <p>Dear ${memberName || 'Team'},</p>
    <p>
      We are inviting you to an <b>Intern Project Status Update Meeting</b> to discuss 
      ongoing tasks, challenges, and next week's plan. Please find the meeting details below:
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
          <b>Date:</b> Thursday, July 31, 2025<br/>
          <b>Time:</b> 4:00 PM – 4:15 PM IST
        </td>
        <td style="border:1px solid #ddd; padding:10px;">
          <b>Meeting Link:</b> <a href="https://meet.google.com/srm-znqo-ykm">Click here to join</a><br/>
          <b>Meeting ID:</b> srm-znqo-ykm<br/>
          <b>Webinar Password:</b> 123456 (if prompted)
     </td>
    </tr>
    </table>

    <h3 style="color:#0e9687;">🎯 Agenda:</h3>
    <ul>
      <li>Progress updates from all developers</li>
      <li>Discussion of current blockers or challenges</li>
      <li>Planning next week's goals</li>
    </ul>

    <p>Please be available on time and come prepared with your updates.</p>

    <p>Best regards,<br/>
    <b>Navya</b><br/>
    TAGSOLNOVA LLP<br/>
    📞 +91-9849816717<br/>
    🌐 <a href="https://nova.tagsol.tech/">https://nova.tagsol.tech/</a>
    </p>
  </div>
    
    </>
  )
}

export default Mail
