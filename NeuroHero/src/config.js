// URL of the Flask prediction service started from predict_outcome.ipynb.
// Override it with REACT_APP_API_BASE_URL in NeuroHero/.env.local.
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

export default API_BASE_URL;
