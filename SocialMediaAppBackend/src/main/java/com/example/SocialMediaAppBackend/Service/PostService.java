package com.example.SocialMediaAppBackend.Service;

import com.example.SocialMediaAppBackend.DTO.CommentDTO;
import com.example.SocialMediaAppBackend.DTO.PostDTO;
import com.example.SocialMediaAppBackend.Entity.Comment;
import com.example.SocialMediaAppBackend.Entity.Post;
import com.example.SocialMediaAppBackend.Entity.User;
import com.example.SocialMediaAppBackend.Repository.CommentRepository;
import com.example.SocialMediaAppBackend.Repository.PostRepository;
import com.example.SocialMediaAppBackend.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    public PostDTO createPost(String email, String content, MultipartFile image) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));

        Post post = new Post();
        post.setAuthor(user.getUsername());
        post.setUser(user);
        post.setContent(content);
        post.setCreatedAt(LocalDateTime.now());

        if (image != null && !image.isEmpty()) {
            try {
                String imageUrl = saveImage(image);
                post.setImageUrl(imageUrl);
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload image", e);
            }
        }

        postRepository.save(post);
        return convertToDTO(post);
    }

    // Example: save image to local folder
    private String saveImage(MultipartFile image) throws IOException {
        String folder = "uploads/";
        String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
        Path path = Paths.get(folder + fileName);
        Files.createDirectories(path.getParent());
        Files.write(path, image.getBytes());
        return "/uploads/" + fileName; // URL to access the image
    }

    // Like a post
    public void likePost(Long postId, String email) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        post.getLikes().add(user);
        postRepository.save(post);
    }

    // Comment on a post
    public CommentDTO commentPost(Long postId, String email, String content) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = Comment.builder()
                .post(post)
                .author(user)
                .content(content)
                .createdAt(LocalDateTime.now())
                .build();

        commentRepository.save(comment);
        return CommentDTO.builder()
                .id(comment.getId())
                .authorUsername(user.getUsername())
                .content(content)
                .createdAt(comment.getCreatedAt())
                .authorProfilePicUrl(user.getProfilePicUrl())
                .build();
    }

    // Get all posts
    public List<PostDTO> getAllPosts() {
        return postRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private PostDTO convertToDTO(Post post) {
        Set<String> likesUsernames = post.getLikes().stream()
                .map(User::getUsername)
                .collect(Collectors.toSet());
        return PostDTO.builder()
                .id(post.getId())
                .authorUsername(post.getAuthor())
                .content(post.getContent())
                .createdAt(post.getCreatedAt())
                .likes(likesUsernames)
                .imageUrl(post.getImageUrl())
                .authorProfilePicUrl(post.getUser().getProfilePicUrl())
                .comments(post.getComments().stream().map(comment ->
                        CommentDTO.builder()
                                .id(comment.getId())
                                .content(comment.getContent())
                                .authorUsername(comment.getAuthor().getUsername())
                                .authorProfilePicUrl(comment.getAuthor().getProfilePicUrl())
                                .createdAt(comment.getCreatedAt())
                                .build()
                ).toList())
                .build();
    }

    public List<PostDTO> getPostsByUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getPosts().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public PostDTO updatePost(Authentication auth, Long id, String content, MultipartFile image) {
        User me = userRepository.findByEmail(auth.getName()).orElseThrow(() -> new RuntimeException("User not found"));
        Post post = postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not found"));
        if (!post.getUser().getId().equals(me.getId())) {
            throw new RuntimeException("Forbidden");
        }

        if (content != null) post.setContent(content);
        if (image != null && !image.isEmpty()) {
            String stored = store(image);
            post.setImageUrl("/uploads/" + stored);
        }

        postRepository.save(post);
        return convertToDTO(post);
    }

    public void deletePost(Authentication auth, Long id) {
        User me = userRepository.findByEmail(auth.getName()).orElseThrow(() -> new RuntimeException("User not found"));
        Post post = postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not found"));
        if (!post.getUser().getId().equals(me.getId())) {
            throw new RuntimeException("Forbidden");
        }
        postRepository.delete(post);
    }

    private String store(MultipartFile file) {
        try {
            String ext = "";
            String original = file.getOriginalFilename();
            if (original != null && original.contains(".")) {
                ext = original.substring(original.lastIndexOf('.'));
            }
            String safeName = Instant.now().toEpochMilli() + "_" + UUID.randomUUID() + ext;
            Path uploadDir = Paths.get("uploads");
            if (!Files.exists(uploadDir)) Files.createDirectories(uploadDir);
            Path dest = uploadDir.resolve(safeName);
            Files.copy(file.getInputStream(), dest);
            return safeName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }
}
