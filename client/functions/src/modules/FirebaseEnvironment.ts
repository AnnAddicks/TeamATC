import * as fs from "fs";

// New approach: Use environment variables from .env file
// For local development, fall back to .env-strava-config.json
let FUNCTIONS_CONFIG: any = {};

// Check for local development config file
if (fs.existsSync('.env-strava-config.json')) {
  FUNCTIONS_CONFIG = require('../.env-strava-config.json');
  console.log("Using local config file");
}

const APP_CONFIG = {
    ORG : process.env.APP_ORG || FUNCTIONS_CONFIG?.app?.org || '',
    ENV : process.env.APP_ENV || FUNCTIONS_CONFIG?.app?.env || '',
    CHALLENGEUID : ""
}

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || FUNCTIONS_CONFIG?.googleApiKey || '';
// Set env vars
const envSet = (org:string, env:string, challengeUid:string) => {
    APP_CONFIG.ORG = org;
    APP_CONFIG.ENV = env;
    APP_CONFIG.CHALLENGEUID = challengeUid;
    
    // console.log(`Using global environment: ${JSON.stringify(APP_CONFIG, null, 2)}`);  
    return;
};

const getFunctionsConfig = () => {
    return FUNCTIONS_CONFIG;
};
const getAppConfig = () => {
    return APP_CONFIG;
};

export { envSet, getFunctionsConfig, getAppConfig, FUNCTIONS_CONFIG, APP_CONFIG, GOOGLE_API_KEY };
