package com.career.backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.career.backend.service.JwtService;
import com.career.backend.service.PredictionService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@CrossOrigin
public class PredictionController {

    private final PredictionService predictionService;
    private final JwtService jwtService;

    public PredictionController(PredictionService predictionService, JwtService jwtService) {
        this.predictionService = predictionService;
        this.jwtService = jwtService;
    }

    @PostMapping("/predict")
    public ResponseEntity<Map<String, Object>> predictCareer(
        @RequestBody Map<String, Object> data,
        HttpServletRequest request
    ) {
        if (!isAuthorized(request)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Unauthorized. Please login again."));
        }
        return ResponseEntity.ok(predictionService.getPrediction(data));
    }

    @PostMapping(value = "/predict/extract-marksheets", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> extractMarksheets(
        HttpServletRequest request,
        @RequestParam String highestQualification,
        @RequestParam(required = false) MultipartFile marksheet10,
        @RequestParam(required = false) MultipartFile marksheet12,
        @RequestParam(required = false) MultipartFile marksheetDiploma,
        @RequestParam(required = false) MultipartFile marksheetBachelor,
        @RequestParam(required = false) MultipartFile marksheetMaster,
        @RequestParam(required = false) MultipartFile marksheetPhd
    ) {
        if (!isAuthorized(request)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Unauthorized. Please login again."));
        }
        return ResponseEntity.ok(predictionService.extractMarksheets(
            highestQualification,
            marksheet10,
            marksheet12,
            marksheetDiploma,
            marksheetBachelor,
            marksheetMaster,
            marksheetPhd
        ));
    }

    private boolean isAuthorized(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return false;
        }

        String token = authHeader.substring(7).trim();
        return !token.isEmpty() && jwtService.isValid(token);
    }
}
