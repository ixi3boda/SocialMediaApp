package com.example.SocialMediaAppBackend.Controller;

import com.example.SocialMediaAppBackend.DTO.PostDTO;
import com.example.SocialMediaAppBackend.Entity.User;
import com.example.SocialMediaAppBackend.Service.PostService;
import com.example.SocialMediaAppBackend.Service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final PostService postService;

    // Add friend
    @PostMapping("/add-friend/{friendEmail}")
    public String addFriend(Authentication authentication, @PathVariable String friendEmail) {
        String email = authentication.getName();
        userService.addFriend(email, friendEmail);
        return "Friend added successfully!";
    }

    @PostMapping("/unfriend/{friendEmail}")
    public void unfriend(Authentication auth, @PathVariable String friendEmail) {
        userService.unfriend(auth.getName(), friendEmail);
    }


    // Block user
    @PostMapping("/block/{blockEmail}")
    public String blockUser(Authentication authentication, @PathVariable String blockEmail) {
        String email = authentication.getName();
        userService.blockUser(email, blockEmail);
        return "User blocked successfully!";
    }

    // Get friends
    @GetMapping("/friends")
    public List<Map<String, String>> getFriends(Authentication authentication) {
        String email = authentication.getName();
        return userService.getFriends(email)
                .stream()
                .map(u -> Map.of(
                        "username", u.getUsername(),
                        "email", u.getEmail(),
                        "profilePicUrl", u.getProfilePicUrl()
                ))
                .collect(Collectors.toList());
    }


    // Get blocked users
    @GetMapping("/blocked")
    public Set<String> getBlockedUsers(Authentication authentication) {
        String email = authentication.getName();
        return userService.getBlockedUsers(email).stream().map(User::getEmail).collect(Collectors.toSet());
    }

    @GetMapping("/{email}/posts")
    public Map<String, Object> getUserPosts(@PathVariable String email) {
        User user = userService.findByEmail(email);
        List<PostDTO> posts = postService.getPostsByUser(email);
        Map<String, Object> res = new HashMap<>();
        res.put("profilePicUrl", user.getProfilePicUrl());
        res.put("posts", posts);
        return res;
    }

    @PutMapping(value = "/me", consumes = { "multipart/form-data" })
    public ResponseEntity<User> updateProfile(Authentication auth,
                                              @RequestParam(value = "username", required = false) String username,
                                              @RequestParam(value = "bio", required = false) String bio,
                                              @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        User updated = userService.updateProfile(auth, username, bio, avatar);
        return ResponseEntity.ok(updated);
    }
    @GetMapping("/search")
    public List<Map<String, String>> searchUsers(@RequestParam String q) {
        return userService.searchUsers(q)
                .stream()
                .map(u -> Map.of(
                        "username", u.getUsername(),
                        "email", u.getEmail(),
                        "profilePicUrl", u.getProfilePicUrl()
                ))
                .collect(Collectors.toList());
    }

    @GetMapping("/me")
    public Map<String, Object> getMe(Authentication auth) {
        String email = auth.getName();
        User user = userService.findByEmail(email);
        Map<String, Object> res = new HashMap<>();
        res.put("username", user.getUsername());
        res.put("email", user.getEmail());
        res.put("bio", user.getBio());
        res.put("profilePicUrl", user.getProfilePicUrl());
        return res;
    }

    @GetMapping("")
    public List<Map<String,String>> getAllUsers(Authentication auth) {
        String currentEmail = auth.getName();
        return userService.getAllUsersBasic(currentEmail);
    }




}
