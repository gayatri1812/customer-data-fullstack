package com.customerapp.service;

import com.customerapp.dto.CreateUserRequest;
import com.customerapp.dto.UserDTO;
import com.customerapp.entity.User;
import com.customerapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserManagementService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public Page<UserDTO> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable)
                .map(this::convertToDTO);
    }

    public UserDTO getUserById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return convertToDTO(user);
    }

    public UserDTO createUser(CreateUserRequest request, UUID currentUserId) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .name(request.getName())
                .role(request.getRole())
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);
        
        // Audit log
        auditService.logAction(currentUserId, "CREATE", "USER", 
                "User created: " + savedUser.getEmail() + " with role: " + savedUser.getRole());

        return convertToDTO(savedUser);
    }

    public UserDTO updateUser(UUID id, CreateUserRequest request, UUID currentUserId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        // Check if email is being changed and already exists
        if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists: " + request.getEmail());
        }

        String oldEmail = user.getEmail();
        String oldRole = user.getRole();

        user.setEmail(request.getEmail());
        user.setName(request.getName());
        user.setRole(request.getRole());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User updatedUser = userRepository.save(user);

        // Audit log
        auditService.logAction(currentUserId, "UPDATE", "USER",
                "User updated: " + oldEmail + " -> " + updatedUser.getEmail() + 
                " | Role: " + oldRole + " -> " + updatedUser.getRole());

        return convertToDTO(updatedUser);
    }

    public UserDTO toggleUserStatus(UUID id, UUID currentUserId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        Boolean oldStatus = user.getIsActive();
        user.setIsActive(!user.getIsActive());

        User updatedUser = userRepository.save(user);

        // Audit log
        auditService.logAction(currentUserId, "UPDATE", "USER",
                "User status toggled: " + user.getEmail() + " " + oldStatus + " -> " + updatedUser.getIsActive());

        return convertToDTO(updatedUser);
    }

    public void deleteUser(UUID id, UUID currentUserId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        userRepository.delete(user);

        // Audit log
        auditService.logAction(currentUserId, "DELETE", "USER", "User deleted: " + user.getEmail());
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole())
                .isActive(user.getIsActive())
                .build();
    }
}
