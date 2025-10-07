// controllers/clerkWebhookController.js

const User = require('../models/User');

exports.handleWebhook = async (req, res) => {
  const event = req.body;

  // We only care about the 'user.created' event for now
  if (event.type === 'user.created') {
    const { id, first_name, last_name, email_addresses } = event.data;

    if (!email_addresses || email_addresses.length === 0) {
      return res.status(400).json({ message: 'No email address provided' });
    }

    try {
      // Check if user already exists
      const existingUser = await User.findOne({ clerkId: id });
      if (existingUser) {
        return res.status(200).json({ message: 'User already exists' });
      }

      // Create new user in our database
      const newUser = new User({
        clerkId: id,
        name: `${first_name || ''} ${last_name || ''}`.trim(),
        email: email_addresses[0].email_address,
      });

      await newUser.save();
      console.log('New user created in MongoDB:', newUser.email);
      return res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
      console.error('Error handling webhook:', error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  // If it's another event type, we just acknowledge it
  return res.status(200).json({ message: 'Webhook received' });
};