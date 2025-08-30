package com.example.SocialMediaAppBackend.Repository;

import com.example.SocialMediaAppBackend.Entity.Comment;
import com.example.SocialMediaAppBackend.Entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByPost(Post post);
}
