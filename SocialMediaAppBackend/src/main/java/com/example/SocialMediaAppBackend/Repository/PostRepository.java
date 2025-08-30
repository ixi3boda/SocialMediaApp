package com.example.SocialMediaAppBackend.Repository;

import com.example.SocialMediaAppBackend.Entity.Post;
import com.example.SocialMediaAppBackend.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByAuthor(User author);
    Post getPostById(Long id);
}
