const { pool } = require('../config/database');
const fs = require('fs').promises;
const path = require('path');

class Contact {
    constructor(name, email, message) {
        this.name = name;
        this.email = email;
        this.message = message;
    }

    // Save contact message to database (with fallback to file)
    async save() {
        try {
            const [result] = await pool.execute(
                'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
                [this.name, this.email, this.message]
            );
            return {
                success: true,
                id: result.insertId,
                message: 'Contact message saved successfully'
            };
        } catch (error) {
            console.error('Error saving contact message to database:', error);

            // Fallback: Save to JSON file
            try {
                const fallbackResult = await this.saveToFile();
                return fallbackResult;
            } catch (fileError) {
                console.error('Error saving to fallback file:', fileError);
                return {
                    success: false,
                    message: 'Failed to save contact message'
                };
            }
        }
    }

    // Fallback method to save to JSON file
    async saveToFile() {
        const contactsFile = path.join(__dirname, '../data/contacts.json');
        const contactData = {
            id: Date.now(), // Use timestamp as ID
            name: this.name,
            email: this.email,
            message: this.message,
            created_at: new Date().toISOString()
        };

        try {
            // Ensure data directory exists
            const dataDir = path.dirname(contactsFile);
            await fs.mkdir(dataDir, { recursive: true });

            // Read existing contacts or create empty array
            let contacts = [];
            try {
                const existingData = await fs.readFile(contactsFile, 'utf8');
                contacts = JSON.parse(existingData);
            } catch (readError) {
                // File doesn't exist or is invalid, start with empty array
                contacts = [];
            }

            // Add new contact
            contacts.push(contactData);

            // Write back to file
            await fs.writeFile(contactsFile, JSON.stringify(contacts, null, 2));

            return {
                success: true,
                id: contactData.id,
                message: 'Contact message saved to file (database unavailable)'
            };
        } catch (error) {
            throw error;
        }
    }

    // Get all contact messages (for admin)
    static async getAll(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                'SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC LIMIT ? OFFSET ?',
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching contact messages:', error);
            return {
                success: false,
                message: 'Failed to fetch contact messages'
            };
        }
    }

    // Get contact message by ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                'SELECT id, name, email, message, created_at FROM contact_messages WHERE id = ?',
                [id]
            );
            return {
                success: true,
                data: rows[0] || null
            };
        } catch (error) {
            console.error('Error fetching contact message:', error);
            return {
                success: false,
                message: 'Failed to fetch contact message'
            };
        }
    }

    // Delete contact message
    static async deleteById(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM contact_messages WHERE id = ?',
                [id]
            );
            return {
                success: result.affectedRows > 0,
                message: result.affectedRows > 0 ? 'Message deleted successfully' : 'Message not found'
            };
        } catch (error) {
            console.error('Error deleting contact message:', error);
            return {
                success: false,
                message: 'Failed to delete contact message'
            };
        }
    }

    // Get message count
    static async getCount() {
        try {
            const [rows] = await pool.execute('SELECT COUNT(*) as count FROM contact_messages');
            return {
                success: true,
                count: rows[0].count
            };
        } catch (error) {
            console.error('Error getting message count:', error);
            return {
                success: false,
                count: 0
            };
        }
    }
}

module.exports = Contact;
