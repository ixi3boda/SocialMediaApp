package com.example.SocialMediaAppBackend.Controller;

import com.example.SocialMediaAppBackend.DTO.CommentDTO;
import com.example.SocialMediaAppBackend.DTO.PostDTO;
import com.example.SocialMediaAppBackend.Service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping("/me")
    public List<PostDTO> getMyPosts(Authentication auth) {
        String email = auth.getName();
        return postService.getPostsByUser(email);
    }

    // Create post
    @PostMapping
    public PostDTO createPost(
            Authentication authentication,
            @RequestParam("content") String content,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        String email = authentication.getName();
        return postService.createPost(email, content, image);
    }

    @PutMapping(value = "/{id}", consumes = { "multipart/form-data" })
    public ResponseEntity<PostDTO> update(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam(value = "content", required = false) String content,
            @RequestPart(value = "image", required = false) MultipartFile image
    ) {
        return ResponseEntity.ok(postService.updatePost(auth, id, content, image));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        postService.deletePost(auth, id);
        return ResponseEntity.noContent().build();
    }


    // Like post
    @PostMapping("/{postId}/like")
    public String likePost(Authentication authentication, @PathVariable Long postId) {
        String email = authentication.getName();
        postService.likePost(postId, email);
        return "Post liked successfully!";
    }

    // Comment on post
    @PostMapping("/{postId}/comment")
    public CommentDTO commentPost(Authentication authentication, @PathVariable Long postId, @RequestBody String content) {
        String email = authentication.getName();
        return postService.commentPost(postId, email, content);
    }

    // Get all posts
    @GetMapping
    public List<PostDTO> getAllPosts() {
        return postService.getAllPosts();
    }
}
