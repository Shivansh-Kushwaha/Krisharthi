const cron = require('node-cron');
const AlertPreference = require('../models/AlertPreference');
const User = require('../models/User');
const Profile = require('../models/Profile');
const { sendEmail, sendSMS } = require('../services/notificationService');

// This simulates a weather API call that might return extreme weather conditions
const checkExtremeWeather = async (district) => {
    // In a real app, you would call an external API like OpenWeatherMap here.
    // For now, we will mock an extreme condition occasionally based on random chance
    // Or just return a specific condition for testing.
    const random = Math.random();
    if (random > 0.9) {
        return {
            type: 'rainfall',
            severity: 'high',
            message: `Heavy rainfall expected in ${district}. Prepare for potential waterlogging.`
        };
    } else if (random > 0.8) {
        return {
            type: 'temperature',
            severity: 'medium',
            message: `High temperatures detected in ${district}. Ensure proper irrigation.`
        };
    }
    return null;
};

const startCronJobs = () => {
    console.log('Initializing cron jobs...');

    // Run every day at 08:00 AM
    // For testing purposes, you can change this to '* * * * *' (every minute)
    cron.schedule('0 8 * * *', async () => {
        console.log('Running daily extreme weather check...');
        try {
            // Get all alert preferences that have at least one alert type enabled
            const preferences = await AlertPreference.find({
                $or: [
                    { rainfall_alerts: true },
                    { waterlogging_alerts: true },
                    { temperature_alerts: true },
                    { pest_alerts: true }
                ]
            }).populate('user_id');

            for (const pref of preferences) {
                const user = pref.user_id;
                if (!user) continue;

                // Get user's profile to find their district
                const profile = await Profile.findOne({ user_id: user._id });
                if (!profile || !profile.district) continue;

                // Check for weather alerts in their district
                const weatherAlert = await checkExtremeWeather(profile.district);
                
                if (weatherAlert) {
                    // Check if user wants this specific type of alert
                    if (
                        (weatherAlert.type === 'rainfall' && pref.rainfall_alerts) ||
                        (weatherAlert.type === 'waterlogging' && pref.waterlogging_alerts) ||
                        (weatherAlert.type === 'temperature' && pref.temperature_alerts)
                    ) {
                        const alertSubject = `Krisharthi Alert: ${weatherAlert.severity.toUpperCase()} ${weatherAlert.type.toUpperCase()}`;
                        
                        // Send Email
                        if (user.email) {
                            await sendEmail(user.email, alertSubject, weatherAlert.message);
                        }

                        // Send SMS
                        if (profile.phone) {
                            await sendSMS(profile.phone, `Krisharthi Alert: ${weatherAlert.message}`);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error in cron job:', error.message);
        }
    });

    console.log('Cron jobs initialized successfully.');
};

module.exports = startCronJobs;
