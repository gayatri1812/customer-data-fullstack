package com.example.customermanagement.service;

import com.example.customermanagement.dto.LoginRequest;
import com.example.customermanagement.dto.LoginResponse;
import com.example.customermanagement.entity.User;
import com.example.customermanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final JwtTokenProvider tokenProvider;
    private final PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest loginRequest) {
        Optional<User> userOptional = userRepository.findByEmailAndRole(
                loginRequest.getEmail(),
                loginRequest.getRole()
        );

        User user;
        if (userOptional.isPresent()) {
            user = userOptional.get();
        } else {
            // Create user if doesn't exist (demo mode)
            user = new User();
            user.setEmail(loginRequest.getEmail());
            user.setPassword(passwordEncoder.encode(loginRequest.getPassword()));
            user.setName(loginRequest.getEmail().split("@")[0].toUpperCase());
            user.setRole(loginRequest.getRole());
            user = userRepository.save(user);
        }

        String token = tokenProvider.generateToken(user.getId().toString(), user.getEmail(), user.getRole());

        return LoginResponse.builder()
                .token(token)
                .user(new LoginResponse.UserInfo(
                        user.getId(),
                        user.getEmail(),
                        user.getName(),
                        user.getRole()
                ))
                .build();
    }
}
