package com.example.SocialMediaAppBackend.Service;

import com.example.SocialMediaAppBackend.Entity.User;
import com.example.SocialMediaAppBackend.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // Add friend
    public void addFriend(String email, String friendEmail) {
        if(email.equals(friendEmail)) throw new RuntimeException("Cannot add yourself as friend");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User friend = userRepository.findByEmail(friendEmail)
                .orElseThrow(() -> new RuntimeException("Friend not found"));

        if(user.getBlockedUsers().contains(friend)) throw new RuntimeException("Cannot add blocked user");
        if(friend.getBlockedUsers().contains(user)) throw new RuntimeException("You are blocked by this user");

        user.getFriends().add(friend);
        friend.getFriends().add(user);
        userRepository.save(user);
    }

    public void blockUser(String email, String blockEmail) {
        if(email.equals(blockEmail)) throw new RuntimeException("Cannot block yourself");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User blockUser = userRepository.findByEmail(blockEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.getFriends().remove(blockUser);

        user.getBlockedUsers().add(blockUser);
        userRepository.save(user);
    }

    // Get friends
    public Set<User> getFriends(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getFriends();
    }

    public List<User> getAllUsers() { return userRepository.findAll(); }
    public List<Map<String,String>> getAllUsersBasic(String currentEmail) {
        return userRepository.findAll().stream()
                .filter(u -> !u.getEmail().equals(currentEmail)) // exclude current user
                .map(u -> Map.of(
                        "username", u.getUsername(),
                        "email", u.getEmail(),
                        "profilePicUrl", u.getProfilePicUrl()
                ))
                .toList();
    }


    public Set<User> getBlockedUsers(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getBlockedUsers();
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + email));
    }

    public User updateProfile(Authentication auth, String username, String bio, MultipartFile avatar) {
        String email = auth.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + email));

        if (username != null && !username.isBlank()) user.setUsername(username.trim());
        if (bio != null) user.setBio(bio);

        if (avatar != null && !avatar.isEmpty()) {
            String filename = store(avatar);
            user.setProfilePicUrl("/uploads/" + filename);
        }

        return userRepository.save(user);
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

    public List<User> searchUsers(String query) {
        return userRepository.findByUsernameContainingIgnoreCase(query);
    }

    public void unfriend(String email, String friendEmail) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User friend = userRepository.findByEmail(friendEmail)
                .orElseThrow(() -> new RuntimeException("Friend not found"));

        user.getFriends().remove(friend);
        friend.getFriends().remove(user);

        userRepository.save(user);
        userRepository.save(friend);
    }

    public String getRelationshipStatus(String username, String otherUsername) {
        if (username.equals(otherUsername)) return "self";

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User other = userRepository.findByUsername(otherUsername)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getBlockedUsers().contains(other)) return "blocked";
        if (user.getFriends().contains(other)) return "friend";
        return "none";
    }


    public List<User> getFriendsRich(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getFriends().stream().collect(Collectors.toList());
    }
}
