import express from "express";
import session from "express-session";

const app = express();
const PORT = 3002;

app.use(session({
  secret: "test-secret",
  resave: false,
  saveUninitialized: false,
}));

// Configuración de Keycloak
const CLIENT_ID = "test-app";
const REDIRECT_URI = "http://localhost:3002/callback";
const KEYCLOAK_URL = "http://localhost:8080";
const REALM = "demo";

const AUTH_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth`;
const TOKEN_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;
const LOGOUT_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/logout`;

function generateState() {
  return Math.random().toString(36).substring(2, 15);
}

// Home
app.get("/", (req, res) => {
  if (!req.session.user) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Keycloak Test</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center; }
          .container { background: white; padding: 3rem; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); text-align: center; max-width: 400px; width: 90%; }
          h1 { color: #333; margin-bottom: 1.5rem; font-size: 2rem; }
          .info { background: #f8f9fa; padding: 1rem; border-radius: 10px; margin: 1.5rem 0; }
          .info p { margin: 0.5rem 0; color: #666; }
          .btn { display: inline-block; background: linear-gradient(45deg, #28a745, #20c997); color: white; padding: 15px 30px; text-decoration: none; border-radius: 50px; font-size: 18px; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3); }
          .btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(40, 167, 69, 0.4); }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🔐 Keycloak Test</h1>
          <div class="info">
            <p><strong>Cliente:</strong> ${CLIENT_ID}</p>
            <p><strong>Puerto:</strong> ${PORT}</p>
          </div>
          <a href="/login" class="btn">🚀 Iniciar Sesión</a>
        </div>
      </body>
      </html>
    `);
  }
  
  const u = req.session.user;
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Dashboard - Keycloak Test</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center; }
        .container { background: white; padding: 3rem; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); text-align: center; max-width: 500px; width: 90%; }
        h1 { color: #28a745; margin-bottom: 2rem; font-size: 2.5rem; }
        .user-info { background: #f8f9fa; padding: 2rem; border-radius: 15px; margin: 2rem 0; }
        .user-info p { margin: 1rem 0; font-size: 1.1rem; color: #333; }
        .user-info strong { color: #495057; }
        .btn { display: inline-block; background: linear-gradient(45deg, #dc3545, #c82333); color: white; padding: 12px 25px; text-decoration: none; border-radius: 50px; font-size: 16px; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3); margin-top: 1rem; }
        .btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(220, 53, 69, 0.4); }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>✅ ¡Bienvenido!</h1>
        <div class="user-info">
          <p><strong>👤 Usuario:</strong> ${u.preferred_username || u.name || 'N/A'}</p>
          <p><strong>📧 Email:</strong> ${u.email || 'N/A'}</p>
          <p><strong>🆔 ID:</strong> ${u.sub || 'N/A'}</p>
        </div>
        <a href="/logout" class="btn">🚪 Cerrar Sesión</a>
      </div>
    </body>
    </html>
  `);
});

// Login
app.get("/login", (req, res) => {
  const state = generateState();
  req.session.oauth_state = state;
  
  const authUrl = `${AUTH_URL}?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=openid+profile+email&state=${state}&prompt=login`;
  
  res.redirect(authUrl);
});

// Callback OAuth
app.get("/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    
    if (error) {
      return res.status(400).send(`❌ Error: ${error}`);
    }
    
    if (!code || state !== req.session.oauth_state) {
      return res.status(400).send("❌ Invalid request");
    }
    
    // Intercambio de código por token
    const tokenResponse = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: CLIENT_ID,
        code: code,
        redirect_uri: REDIRECT_URI,
      }),
    });
    
    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      return res.status(500).send(`Token error: ${errorText}`);
    }
    
    const tokens = await tokenResponse.json();
    
    // Decodificar ID token
    if (tokens.id_token) {
      const payload = tokens.id_token.split('.')[1];
      const decoded = JSON.parse(Buffer.from(payload, 'base64').toString());
      req.session.user = decoded;
      req.session.id_token = tokens.id_token;
    }
    
    res.redirect("/");
    
  } catch (error) {
    res.status(500).send(`Server error: ${error.message}`);
  }
});

// Logout
app.get("/logout", (req, res) => {
  const idToken = req.session.id_token;
  
  req.session.destroy(() => {
    let keycloakLogoutUrl = LOGOUT_URL;
    if (idToken) {
      keycloakLogoutUrl += `?id_token_hint=${idToken}`;
    }
    
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cerrando sesión...</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
          .logout-container { max-width: 500px; margin: 0 auto; background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .btn { display: inline-block; background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 10px; }
          .btn-success { background: #28a745; }
        </style>
      </head>
      <body>
        <div class="logout-container">
          <h2>🚪 Cerrando sesión...</h2>
          <p>Para cerrar completamente la sesión de Keycloak:</p>
          <a href="${keycloakLogoutUrl}" target="_blank" class="btn">1. Cerrar en Keycloak</a>
          <br>
          <a href="/" class="btn btn-success">2. Volver al inicio</a>
          <script>
            setTimeout(() => {
              window.open('${keycloakLogoutUrl}', '_blank', 'width=600,height=400');
            }, 1000);
          </script>
        </div>
      </body>
      </html>
    `);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Keycloak Test App: http://localhost:${PORT}`);
});