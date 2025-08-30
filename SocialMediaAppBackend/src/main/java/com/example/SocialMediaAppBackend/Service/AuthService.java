package com.example.SocialMediaAppBackend.Service;

import com.example.SocialMediaAppBackend.DTO.AuthRequest;
import com.example.SocialMediaAppBackend.DTO.AuthResponse;
import com.example.SocialMediaAppBackend.DTO.RegisterRequest;
import com.example.SocialMediaAppBackend.Entity.User;
import com.example.SocialMediaAppBackend.Repository.UserRepository;
import com.example.SocialMediaAppBackend.SecurityConfig.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;


    public AuthResponse register(RegisterRequest request) {
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .username(request.getUsername())
                .role(request.getRole())
                .bio("")
                .profilePicUrl("")
                .build();
        userRepository.save(user);
        String token = jwtService.generateToken(user.getEmail());
        return AuthResponse.builder().token(token).build();
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );
        String token = jwtService.generateToken(request.getEmail());
        return AuthResponse.builder().token(token).build();
    }
}
