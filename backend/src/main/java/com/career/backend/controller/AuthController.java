package com.career.backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.career.backend.service.JwtService;
import com.career.backend.service.UserStore;

@RestController
@RequestMapping("/auth")
@CrossOrigin
public class AuthController {

    private final UserStore userStore;
    private final JwtService jwtService;

    public AuthController(UserStore userStore, JwtService jwtService) {
        this.userStore = userStore;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> payload) {
        String fullName = payload.getOrDefault("fullName", "").trim();
        String email = payload.getOrDefault("email", "").trim();
        String username = userStore.normalizeUsername(payload.getOrDefault("username", ""));
        String password = payload.getOrDefault("password", "").trim();

        Map<String, Object> response = new HashMap<>();

        if (fullName.isEmpty() || email.isEmpty() || username.isEmpty() || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "All registration fields are required.");
            return response;
        }

        if (userStore.exists(username)) {
            response.put("success", false);
            response.put("message", "Username already exists.");
            return response;
        }

        Map<String, String> userData = new HashMap<>();
        userData.put("fullName", fullName);
        userData.put("email", email);
        userData.put("password", password);
        userStore.save(username, userData);

        response.put("success", true);
        response.put("message", "Registration successful.");
        return response;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> payload) {
        String identifier = payload.getOrDefault("username", "").trim();
        String password = payload.getOrDefault("password", "").trim();

        Map<String, Object> response = new HashMap<>();
        Map<String, String> userData = userStore.findByUsernameOrEmail(identifier);

        if (userData == null) {
            response.put("success", false);
            response.put("message", "Account not found. Use your registered username or email, or register first.");
            return response;
        }

        if (!password.equals(userData.get("password"))) {
            response.put("success", false);
            response.put("message", "Incorrect password.");
            return response;
        }

        response.put("success", true);
        response.put("message", "Login successful.");
        response.put("username", userData.get("username"));
        response.put("fullName", userData.get("fullName"));
        response.putAll(jwtService.generateToken(userData.get("username"), userData.get("fullName")));
        return response;
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@RequestBody Map<String, String> payload) {
        String username = userStore.normalizeUsername(payload.getOrDefault("username", ""));
        String email = payload.getOrDefault("email", "").trim();
        String newPassword = payload.getOrDefault("newPassword", "").trim();

        Map<String, Object> response = new HashMap<>();
        Map<String, String> userData = userStore.find(username);

        if (userData == null) {
            response.put("success", false);
            response.put("message", "Username not found. Register first.");
            return response;
        }

        if (!email.equalsIgnoreCase(userData.getOrDefault("email", ""))) {
            response.put("success", false);
            response.put("message", "Email does not match this account.");
            return response;
        }

        if (newPassword.length() < 4) {
            response.put("success", false);
            response.put("message", "Password must be at least 4 characters.");
            return response;
        }

        Map<String, String> updates = new HashMap<>();
        updates.put("password", newPassword);
        userStore.update(username, updates);

        response.put("success", true);
        response.put("message", "Password reset successful.");
        return response;
    }

    @PostMapping("/restore")
    public Map<String, Object> restore(@RequestBody Map<String, String> payload) {
        String username = userStore.normalizeUsername(payload.getOrDefault("username", ""));
        String password = payload.getOrDefault("password", "").trim();
        String fullName = payload.getOrDefault("fullName", "").trim();
        String email = payload.getOrDefault("email", "").trim();

        Map<String, Object> response = new HashMap<>();

        if (username.isEmpty() || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "Username and password are required.");
            return response;
        }

        Map<String, String> userData = new HashMap<>();
        userData.put("fullName", fullName.isEmpty() ? username : fullName);
        userData.put("email", email.isEmpty() ? username + "@careerpulse.local" : email);
        userData.put("password", password);
        userStore.restoreOrUpdate(username, userData);

        response.put("success", true);
        response.put("message", "Account restored on server.");
        response.put("username", username);
        response.put("fullName", userData.get("fullName"));
        return response;
    }
}
