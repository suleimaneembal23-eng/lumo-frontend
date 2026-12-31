// Frontend API URL Configuration
// In Production: defaults to "/api" (proxied by Netlify _redirects to Render backend)
// In Development: defaults to http://<current_hostname>:5000/api for local or LAN/mobile testing
export const API_URL = import.meta.env.VITE_API_URL || (
    import.meta.env.PROD 
        ? "/api" 
        : `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:5000/api`
);
