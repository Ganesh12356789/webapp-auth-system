const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const db = require("./db");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        "http://localhost:5000/api/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      const email = profile.emails[0].value;
      const name = profile.displayName;
      const googleId = profile.id;

      const sql =
        "SELECT * FROM users WHERE email = ?";

      db.query(sql, [email], (err, results) => {
        if (err) {
          return done(err, null);
        }

        if (results.length === 0) {
          const insertSql = `
            INSERT INTO users
            (name, email, provider, provider_id)
            VALUES (?, ?, 'google', ?)
          `;

          db.query(
            insertSql,
            [name, email, googleId],
            (err, result) => {
              if (err) {
                return done(err, null);
              }

              return done(null, {
                id: result.insertId,
                email,
              });
            }
          );
        } else {
          return done(null, {
            id: results[0].id,
            email: results[0].email,
          });
        }
      });
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

module.exports = passport;