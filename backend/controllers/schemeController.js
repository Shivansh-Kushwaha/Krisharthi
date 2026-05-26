const Scheme = require('../models/Scheme');

// Initial seed data for schemes
const initialSchemes = [
    { title: "PM-KISAN Samman Nidhi", description: "Direct income support to farmer families owning cultivable land", category: "Income Support", amount: "₹6,000 per year", eligibility: "All landholding farmer families", deadline: "2024-03-31", status: "active", provider: "Central Government" },
    { title: "Organic Farming Promotion Scheme", description: "Financial assistance for transitioning to organic farming methods", category: "Organic Farming", amount: "₹50,000 per hectare", eligibility: "Small and marginal farmers", deadline: "2024-02-28", status: "active", provider: "Kerala Government" },
    { title: "Soil Health Management", description: "Support for soil testing and nutrient management", category: "Soil Health", amount: "₹15,000 per hectare", eligibility: "All farmers", deadline: "2024-04-15", status: "active", provider: "State Government" },
    { title: "Coconut Development Board Subsidy", description: "Support for coconut cultivation and processing units", category: "Horticulture", amount: "Up to ₹2,00,000", eligibility: "Coconut growers", deadline: "2024-01-20", status: "closing_soon", provider: "Central Government" },
    { title: "Krishak Bandhu Scheme", description: "Comprehensive support for farmers including life insurance", category: "Insurance", amount: "₹5,000 + Insurance", eligibility: "All registered farmers", deadline: "2024-05-30", status: "active", provider: "State Government" },
    { title: "Precision Farming Development", description: "Technology adoption support for modern farming methods", category: "Technology", amount: "₹1,00,000 per unit", eligibility: "Progressive farmers", deadline: "2024-02-10", status: "closing_soon", provider: "Central Government" }
];

exports.getAllSchemes = async (req, res) => {
    try {
        let schemes = await Scheme.find({});
        if (schemes.length === 0) {
            schemes = await Scheme.insertMany(initialSchemes);
        }
        res.status(200).json({ success: true, data: schemes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.checkEligibility = async (req, res) => {
    try {
        const { state, district, landSize, cropType, farmerCategory } = req.body;
        
        let allSchemes = await Scheme.find({});
        if (allSchemes.length === 0) {
            allSchemes = await Scheme.insertMany(initialSchemes);
        }

        const results = [];

        // Simple hardcoded logic analogous to the frontend logic for demo purposes
        // In a real scenario, this would use a rule engine or LLM based on scheme descriptions
        
        const pushScheme = (title, reason) => {
            const s = allSchemes.find(sch => sch.title === title);
            if (s) {
                results.push({
                    id: s._id,
                    name: s.title,
                    description: s.description,
                    eligibilityReason: reason,
                    amount: s.amount
                });
            }
        };

        // PM-KISAN
        pushScheme("PM-KISAN Samman Nidhi", "All landholding farmer families are eligible.");
        
        // Organic farming
        if (landSize <= 5) pushScheme("Organic Farming Promotion Scheme", "Small and marginal farmers with land ≤5 acres.");

        // Soil health
        pushScheme("Soil Health Management", "All farmers are eligible for soil health cards.");

        // Coconut
        const southernStates = ["kerala", "karnataka", "tamil nadu", "andhra pradesh", "telangana", "goa"];
        if (state && southernStates.includes(state.toLowerCase())) {
            pushScheme("Coconut Development Board Subsidy", "Coconut growers in southern states.");
        }

        // Insurance
        pushScheme("Krishak Bandhu Scheme", "All registered farmers.");

        // Micro irrigation equivalent
        if (landSize <= 12) pushScheme("Precision Farming Development", "Farmers with land <=12 acres (Technology adoption).");

        res.status(200).json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createScheme = async (req, res) => {
    try {
        const scheme = await Scheme.create(req.body);
        res.status(201).json({ success: true, data: scheme });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.updateScheme = async (req, res) => {
    try {
        const scheme = await Scheme.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!scheme) {
            return res.status(404).json({ success: false, error: 'Scheme not found' });
        }
        res.status(200).json({ success: true, data: scheme });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteScheme = async (req, res) => {
    try {
        const scheme = await Scheme.findByIdAndDelete(req.params.id);
        if (!scheme) {
            return res.status(404).json({ success: false, error: 'Scheme not found' });
        }
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
