export const projects = [
  {
    id: 1,
    title: "RetinaVision AI — Cardiovascular Disease Risk Prediction",
    category: "Dual-Modal AI & Healthcare",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1000&auto=format&fit=crop",
    tech: ["Python", "FastAPI", "EfficientNet", "XGBoost", "LightGBM", "Grad-CAM", "SHAP"],
    bullets: [
      "Trained an EfficientNet model on retinal fundus images to classify cardiovascular risk into low, medium and high categories.",
      "Trained XGBoost, LightGBM, MLP and Random Forest models on 27 features derived from 11 clinical inputs.",
      "Integrated the retinal model and weighted clinical ensemble into a single FastAPI workflow for risk assessment.",
      "PDF reports include Grad-CAM heatmaps and SHAP charts to show which image regions and clinical features influenced results."
    ],
    github: "https://github.com/SuhasSakri/RetinaVision-AI-Cardiovascular-Disease-Risk-Prediction"
  },
  {
    id: 2,
    title: "Accentrix — AI Pronunciation Coach",
    category: "AI & Full-Stack Microservices",
    image: "https://images.unsplash.com/photo-1589254065878-42c9da997008?q=80&w=1000&auto=format&fit=crop",
    tech: ["React.js", "Whisper", "FastAPI", "Node.js", "Express.js", "MongoDB Atlas", "JWT", "bcrypt"],
    bullets: [
      "Built a React app with browser-based audio recording and text-to-speech practice in 9 languages.",
      "Integrated Whisper into a local FastAPI service to compare transcripts with practice text using edit distance and word error rate.",
      "Implemented JWT authentication and bcrypt password hashing in Node.js and Express, with session history in MongoDB Atlas."
    ],
    github: "https://github.com/SuhasSakri/accentrix"
  },
  {
    id: 3,
    title: "Laptop Price Predictor & Recommender",
    category: "Machine Learning & Flask API",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000&auto=format&fit=crop",
    tech: ["Python", "Flask", "Random Forest", "Render"],
    bullets: [
      "Trained a Random Forest regressor on 1,000+ laptop records using 7 features to estimate prices in INR.",
      "Deployed a Flask app on Render that filters laptops by budget and ranks the top 10 by specifications per rupee."
    ],
    demo: "https://laptop-price-prediction-x8g5.onrender.com"
  },
  {
    id: 4,
    title: "GrowRight — AI Health & Nutrition Platform",
    category: "Full-Stack Health Web App",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1000&auto=format&fit=crop",
    tech: ["PHP", "MySQL", "Llama 3.3", "Groq API"],
    bullets: [
      "Built a PHP and MySQL app with activity plans for 3 age groups (ages 3\u201313) and meal suggestions for 4 regions of Karnataka.",
      "Integrated Llama 3.3 through the Groq API for wellness chat and built separate user and admin dashboards.",
      "Protected accounts with session authentication, hashed passwords and prepared SQL statements."
    ],
    github: "https://github.com/SuhasSakri/GrowRight"
  }
];
