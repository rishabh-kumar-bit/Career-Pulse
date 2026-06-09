package com.career.backend.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Map;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.security.Keys;
import javax.crypto.SecretKey;

@Service
public class JwtService {

    private static final long TOKEN_EXPIRY_HOURS = 12;
    private static final String DEFAULT_SECRET = "careerpulse-demo-jwt-secret-key-2026-career-guidance-platform";

    private final SecretKey secretKey;

    public JwtService() {
        String configuredSecret = System.getenv("CAREERPULSE_JWT_SECRET");
        String secret = (configuredSecret == null || configuredSecret.trim().isEmpty())
            ? DEFAULT_SECRET
            : configuredSecret.trim();
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public Map<String, Object> generateToken(String username, String fullName) {
        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plus(TOKEN_EXPIRY_HOURS, ChronoUnit.HOURS);

        String token = Jwts.builder()
            .subject(username)
            .claim("fullName", fullName)
            .issuedAt(Date.from(issuedAt))
            .expiration(Date.from(expiresAt))
            .signWith(secretKey)
            .compact();

        return Map.of(
            "token", token,
            "expiresAt", expiresAt.toString()
        );
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public boolean isValid(String token) {
        try {
            parseToken(token);
            return true;
        } catch (JwtException | IllegalArgumentException exception) {
            return false;
        }
    }
}
