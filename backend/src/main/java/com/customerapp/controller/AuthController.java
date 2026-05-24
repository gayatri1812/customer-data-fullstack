package com.customerapp.controller;

import com.customerapp.dto.*;
import com.customerapp.entity.User;
import com.customerapp.repository.UserRepository;
import com.customerapp.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", maxAge = 3600)
public class AuthController {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody LoginRequest loginRequest) {
        try {
            // For demo purposes, create user if doesn't exist or login existing user
            User user = userRepository.findByEmail(loginRequest.getEmail())
                    .orElseGet(() -> {
                        User newUser = User.builder()
                                .email(loginRequest.getEmail())
                                .password(passwordEncoder.encode(loginRequest.getPassword()))
                                .name(loginRequest.getEmail().split("@")[0].toUpperCase())
                                .role(loginRequest.getRole())
                                .isActive(true)
                                .build();
                        return userRepository.save(newUser);
                    });

            String token = jwtTokenProvider.generateTokenForLogin(user.getEmail(), user.getRole());

            UserDTO userDTO = UserDTO.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .name(user.getName())
                    .role(user.getRole())
                    .build();

            LoginResponse loginResponse = LoginResponse.builder()
                    .token(token)
                    .user(userDTO)
                    .build();

            return ResponseEntity.ok(ApiResponse.success(loginResponse, "Login successful"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<ApiResponse<Void>> validateToken(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.substring(7);
            if (jwtTokenProvider.validateToken(jwt)) {
                return ResponseEntity.ok(ApiResponse.success(null, "Token is valid"));
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid token"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid token"));
        }
    }
}
