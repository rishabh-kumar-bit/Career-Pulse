package com.career.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.annotation.PostConstruct;

@Service
public class UserStore {

    private final Map<String, Map<String, String>> users = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private Path usersFile;

    @PostConstruct
    public void init() {
        usersFile = resolveUsersFilePath();
        loadUsers();
        System.out.println("CareerPulse users loaded: " + users.size() + " from " + usersFile);
    }

    private Path resolveUsersFilePath() {
        String userDir = System.getProperty("user.dir");
        Path[] candidates = new Path[] {
                Paths.get(userDir, "backend", "data", "users.json"),
                Paths.get(userDir, "data", "users.json"),
                Paths.get("backend", "data", "users.json"),
                Paths.get("data", "users.json"),
        };

        for (Path candidate : candidates) {
            Path absolute = candidate.toAbsolutePath().normalize();
            if (Files.exists(absolute)) {
                return absolute;
            }
        }

        Path preferred = Paths.get(userDir, "backend", "data", "users.json").toAbsolutePath().normalize();
        if (userDir.endsWith("backend")) {
            preferred = Paths.get(userDir, "data", "users.json").toAbsolutePath().normalize();
        }
        return preferred;
    }

    private void loadUsers() {
        if (!Files.exists(usersFile)) {
            return;
        }

        try {
            String json = Files.readString(usersFile);
            Map<String, Map<String, String>> loaded = objectMapper.readValue(
                    json,
                    new TypeReference<Map<String, Map<String, String>>>() {});

            if (loaded != null) {
                users.clear();
                users.putAll(loaded);
            }
        } catch (IOException exception) {
            System.err.println("Could not load users file: " + exception.getMessage());
        }
    }

    public String normalizeUsername(String username) {
        return username == null ? "" : username.trim().toLowerCase(Locale.ROOT);
    }

    public boolean exists(String username) {
        return users.containsKey(normalizeUsername(username));
    }

    public Map<String, String> find(String username) {
        return users.get(normalizeUsername(username));
    }

    public Map<String, String> findByUsernameOrEmail(String identifier) {
        String normalizedIdentifier = normalizeUsername(identifier);
        Map<String, String> directMatch = users.get(normalizedIdentifier);
        if (directMatch != null) {
            return directMatch;
        }

        return users.values().stream()
            .filter(user -> normalizeUsername(user.getOrDefault("email", "")).equals(normalizedIdentifier))
            .findFirst()
            .map(HashMap::new)
            .orElse(null);
    }

    public void save(String username, Map<String, String> userData) {
        String key = normalizeUsername(username);
        userData.put("username", key);
        users.put(key, new HashMap<>(userData));
        persist();
    }

    public void update(String username, Map<String, String> updates) {
        String key = normalizeUsername(username);
        Map<String, String> userData = users.get(key);
        if (userData == null) {
            return;
        }
        userData.putAll(updates);
        persist();
    }

    public void restoreOrUpdate(String username, Map<String, String> userData) {
        String key = normalizeUsername(username);
        Map<String, String> existing = users.get(key);
        if (existing == null) {
            save(username, userData);
            return;
        }
        existing.putAll(userData);
        existing.put("username", key);
        persist();
    }

    private synchronized void persist() {
        try {
            Files.createDirectories(usersFile.getParent());
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(usersFile.toFile(), users);
        } catch (IOException exception) {
            System.err.println("Could not save users file: " + exception.getMessage());
        }
    }
}
