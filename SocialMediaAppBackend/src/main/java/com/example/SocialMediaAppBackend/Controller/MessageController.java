package com.example.SocialMediaAppBackend.Controller;

import com.example.SocialMediaAppBackend.DTO.MessageDTO;
import com.example.SocialMediaAppBackend.Service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    // Send message
    @PostMapping("/send/{receiverEmail}")
    public MessageDTO sendMessage(Authentication authentication,
                                  @PathVariable String receiverEmail,
                                  @RequestBody String content) {
        String senderEmail = authentication.getName();
        return messageService.sendMessage(senderEmail, receiverEmail, content);
    }

    // Get chat between authenticated user and another user
    @GetMapping("/chat/{friendEmail}")
    public List<MessageDTO> getChat(Authentication authentication,
                                    @PathVariable String friendEmail) {
        String email = authentication.getName();
        return messageService.getChat(email, friendEmail);
    }
}
