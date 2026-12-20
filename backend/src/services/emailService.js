const {
  WEBSITE_NAME,
  getEmailCredentials,
  isEmailConfigured,
  createTransporter
} = require('../config/mailer');
const {
  buildWelcomeEmail,
  buildOrderConfirmationEmail,
  buildOrderDeliveredEmail
} = require('../templates/emailTemplates');
const User = require('../models/User');
const Order = require('../models/Order');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class EmailService {
  /**
   * Low-level email sender with full error isolation
   */
  static async sendEmail({ to, cc = null, subject, html, text }) {
    try {
      if (!to || !EMAIL_REGEX.test(String(to).trim())) {
        return {
          sent: false,
          skipped: true,
          reason: 'Missing or invalid recipient email address'
        };
      }

      if (!isEmailConfigured()) {
        console.warn(`[EmailService] Skipping email ("${subject}") — email credentials not configured.`);
        return {
          sent: false,
          skipped: true,
          reason: 'Email service is not configured'
        };
      }

      const { emailUser } = getEmailCredentials();
      const transporter = await createTransporter();

      const mailOptions = {
        from: `"${WEBSITE_NAME} Team" <${emailUser}>`,
        to: String(to).trim(),
        subject,
        text,
        html
      };

      if (cc && EMAIL_REGEX.test(String(cc).trim()) && String(cc).trim().toLowerCase() !== String(to).trim().toLowerCase()) {
        mailOptions.cc = String(cc).trim();
      }

      const info = await transporter.sendMail(mailOptions);

      console.log(`[EmailService] Email sent to ${to}${mailOptions.cc ? ` (cc: ${mailOptions.cc})` : ''} (${subject}) | messageId: ${info.messageId}`);
      return {
        sent: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error(`[EmailService] Failed to send email to ${to} (${subject}):`, error.message);
      return {
        sent: false,
        error: error.message
      };
    }
  }

  /**
   * Send welcome email once after user registration, reading actual user from DB
   */
  static async sendWelcomeEmailForUser(userId) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.email) {
        return { sent: false, skipped: true, reason: 'User or registered email not found' };
      }

      const claimed = await User.claimWelcomeEmail(user.id);
      if (!claimed) {
        return { sent: false, duplicatePrevented: true };
      }

      const { subject, html, text } = buildWelcomeEmail({
        userName: user.name,
        userEmail: user.email,
        websiteName: WEBSITE_NAME
      });

      const result = await this.sendEmail({
        to: user.email,
        subject,
        html,
        text
      });

      await User.recordWelcomeEmailResult(user.id, {
        sent: result.sent,
        error: result.error || result.reason || null
      });

      return result;
    } catch (error) {
      console.error('[EmailService] Unexpected error in sendWelcomeEmailForUser:', error.message);
      return { sent: false, error: error.message };
    }
  }

  /**
   * Send order confirmation email once after order is confirmed, reading actual order & user from DB
   */
  static async sendOrderConfirmationEmailForOrder(orderId) {
    try {
      const order = await Order.getById(orderId);
      if (!order) {
        return { sent: false, skipped: true, reason: `Order ${orderId} not found` };
      }

      let dbUser = null;
      if (order.userId) {
        dbUser = await User.findById(order.userId);
      }

      const registeredEmail = (dbUser?.email || '').trim();
      const formEmail = (order.customer?.email || '').trim();
      const recipientEmail = registeredEmail || formEmail;
      const ccEmail = registeredEmail && formEmail && registeredEmail.toLowerCase() !== formEmail.toLowerCase()
        ? formEmail
        : null;
      const recipientName = (dbUser?.name || order.customer?.name || '').trim();

      if (!recipientEmail || !EMAIL_REGEX.test(recipientEmail)) {
        return { sent: false, skipped: true, reason: 'No valid customer email on order or user profile' };
      }

      const claimed = await Order.claimConfirmationEmail(order.id);
      if (!claimed) {
        return { sent: false, duplicatePrevented: true };
      }

      const { subject, html, text } = buildOrderConfirmationEmail({
        userName: recipientName,
        order,
        websiteName: WEBSITE_NAME
      });

      const result = await this.sendEmail({
        to: recipientEmail,
        cc: ccEmail,
        subject,
        html,
        text
      });

      await Order.recordConfirmationEmailResult(order.id, {
        sent: result.sent,
        error: result.error || result.reason || null
      });

      return result;
    } catch (error) {
      console.error('[EmailService] Unexpected error in sendOrderConfirmationEmailForOrder:', error.message);
      return { sent: false, error: error.message };
    }
  }

  /**
   * Send thank-you email once when order status transitions to Delivered
   */
  static async sendOrderDeliveredEmailForOrder(orderId) {
    try {
      const order = await Order.getById(orderId);
      if (!order) {
        return { sent: false, skipped: true, reason: `Order ${orderId} not found` };
      }

      if (order.orderStatus !== 'Delivered') {
        return { sent: false, skipped: true, reason: 'Order status is not Delivered' };
      }

      let dbUser = null;
      if (order.userId) {
        dbUser = await User.findById(order.userId);
      }

      const recipientEmail = (dbUser?.email || order.customer?.email || '').trim();
      const recipientName = (dbUser?.name || order.customer?.name || '').trim();

      if (!recipientEmail || !EMAIL_REGEX.test(recipientEmail)) {
        return { sent: false, skipped: true, reason: 'No valid customer email on user profile or order' };
      }

      const claimed = await Order.claimDeliveryEmail(order.id);
      if (!claimed) {
        return { sent: false, duplicatePrevented: true };
      }

      const { subject, html, text } = buildOrderDeliveredEmail({
        userName: recipientName,
        order,
        websiteName: WEBSITE_NAME
      });

      const result = await this.sendEmail({
        to: recipientEmail,
        subject,
        html,
        text
      });

      await Order.recordDeliveryEmailResult(order.id, {
        sent: result.sent,
        error: result.error || result.reason || null
      });

      return result;
    } catch (error) {
      console.error('[EmailService] Unexpected error in sendOrderDeliveredEmailForOrder:', error.message);
      return { sent: false, error: error.message };
    }
  }
}

module.exports = EmailService;
