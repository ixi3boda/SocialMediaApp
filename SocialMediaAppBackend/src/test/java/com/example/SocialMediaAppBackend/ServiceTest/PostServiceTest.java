package com.example.SocialMediaAppBackend.ServiceTest;

import com.example.SocialMediaAppBackend.Entity.Post;
import com.example.SocialMediaAppBackend.Repository.PostRepository;
import com.example.SocialMediaAppBackend.Service.PostService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

public class PostServiceTest {

    @Mock
    private PostRepository postRepository;

    @InjectMocks
    private PostService postService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }


    @Test
    void testGetPostById() {
        Post post = new Post();
        post.setId(1L);
        post.setContent("Test Post");

        when(postRepository.findById(1L)).thenReturn(Optional.of(post));

        Post foundPost = postRepository.getPostById(1L);

        assertEquals("Test Post", foundPost.getContent());
        verify(postRepository, times(1)).findById(1L);
    }

}
