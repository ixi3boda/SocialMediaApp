package com.example.SocialMediaAppBackend.DTO;

import com.example.SocialMediaAppBackend.Entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    private String email;
    private String password;
    private String username;
    private Role role;
    private String profilePicUrl;
    private String bio;
}
