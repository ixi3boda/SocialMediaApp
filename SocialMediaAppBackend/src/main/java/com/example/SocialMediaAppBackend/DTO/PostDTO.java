package com.example.SocialMediaAppBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostDTO {
    private Long id;
    private String authorUsername;
    private String content;
    private LocalDateTime createdAt;
    private Set<String> likes;
    private String authorProfilePicUrl;
    private AuthRequest user;
    private String imageUrl;
    private List<CommentDTO> comments;
}
