package com.career.backend.service;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PredictionService {

    private static final String FLASK_PREDICT_URL = "http://127.0.0.1:5000/predict";
    private static final String FLASK_EXTRACT_URL = "http://127.0.0.1:5000/extract-marksheets";

    public Map<String, Object> getPrediction(Map<String, Object> data) {
        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> normalizedResponse = new HashMap<>();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(data, headers);

        ResponseEntity<Map> response;
        try {
            response = restTemplate.exchange(FLASK_PREDICT_URL, HttpMethod.POST, request, Map.class);
        } catch (RestClientException exception) {
            normalizedResponse.put("error", "Flask AI service is unavailable. Start python ml-model/app.py first.");
            return normalizedResponse;
        }

        Map<String, Object> responseBody = response.getBody();
        if (responseBody == null) {
            normalizedResponse.put("career", "No prediction returned");
            return normalizedResponse;
        }

        normalizedResponse.putAll(responseBody);
        return normalizedResponse;
    }

    public Map<String, Object> extractMarksheets(
        String highestQualification,
        MultipartFile marksheet10,
        MultipartFile marksheet12,
        MultipartFile marksheetDiploma,
        MultipartFile marksheetBachelor,
        MultipartFile marksheetMaster,
        MultipartFile marksheetPhd
    ) {
        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> normalizedResponse = new HashMap<>();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("highestQualification", highestQualification);

        try {
            addIfPresent(body, "marksheet10", marksheet10);
            addIfPresent(body, "marksheet12", marksheet12);
            addIfPresent(body, "marksheetDiploma", marksheetDiploma);
            addIfPresent(body, "marksheetBachelor", marksheetBachelor);
            addIfPresent(body, "marksheetMaster", marksheetMaster);
            addIfPresent(body, "marksheetPhd", marksheetPhd);
        } catch (IOException exception) {
            normalizedResponse.put("error", "Unable to read uploaded marksheets.");
            return normalizedResponse;
        }

        HttpEntity<MultiValueMap<String, Object>> request = new HttpEntity<>(body, headers);

        ResponseEntity<Map> response;
        try {
            response = restTemplate.exchange(FLASK_EXTRACT_URL, HttpMethod.POST, request, Map.class);
        } catch (RestClientException exception) {
            normalizedResponse.put("error", "Flask AI service is unavailable. Start python ml-model/app.py first.");
            return normalizedResponse;
        }

        Map<String, Object> responseBody = response.getBody();
        if (responseBody == null) {
            normalizedResponse.put("error", "No extraction data returned.");
            return normalizedResponse;
        }

        normalizedResponse.putAll(responseBody);
        return normalizedResponse;
    }

    private void addIfPresent(MultiValueMap<String, Object> body, String key, MultipartFile file) throws IOException {
        if (file != null && !file.isEmpty()) {
            body.add(key, asFileResource(file));
        }
    }

    private ByteArrayResource asFileResource(MultipartFile file) throws IOException {
        return new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename();
            }
        };
    }
}
