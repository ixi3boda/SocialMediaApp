package com.example.SocialMediaAppBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentDTO {
    private Long id;
    private String authorUsername;
    private String content;
    private LocalDateTime createdAt;
    private String authorProfilePicUrl;
}
