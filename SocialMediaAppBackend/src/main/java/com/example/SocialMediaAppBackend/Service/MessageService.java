package com.example.SocialMediaAppBackend.Service;

import com.example.SocialMediaAppBackend.DTO.MessageDTO;
import com.example.SocialMediaAppBackend.Entity.Message;
import com.example.SocialMediaAppBackend.Entity.User;
import com.example.SocialMediaAppBackend.Repository.MessageRepository;
import com.example.SocialMediaAppBackend.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    // Send message
    public MessageDTO sendMessage(String senderEmail, String receiverEmail, String content) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findByEmail(receiverEmail)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        if(sender.getBlockedUsers().contains(receiver) || receiver.getBlockedUsers().contains(sender))
            throw new RuntimeException("Cannot send message. User is blocked.");

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(content)
                .sentAt(LocalDateTime.now())
                .build();

        messageRepository.save(message);

        return MessageDTO.builder()
                .id(message.getId())
                .senderUsername(senderEmail)
                .receiverUsername(receiverEmail)
                .content(content)
                .sentAt(message.getSentAt())
                .senderProfilePicUrl(sender.getProfilePicUrl())
                .build();
    }

    // Get chat between two users
    public List<MessageDTO> getChat(String user1, String user2) {
        User u1 = userRepository.findByEmail(user1).orElseThrow(() -> new RuntimeException("User not found"));
        User u2 = userRepository.findByEmail(user2).orElseThrow(() -> new RuntimeException("User not found"));

        List<Message> messages = messageRepository.findBySenderAndReceiver(u1, u2);
        messages.addAll(messageRepository.findBySenderAndReceiver(u2, u1));

        return messages.stream()
                .sorted((m1, m2) -> m1.getSentAt().compareTo(m2.getSentAt()))
                .map(m -> MessageDTO.builder()
                        .id(m.getId())
                        .senderUsername(m.getSender().getUsername())
                        .senderProfilePicUrl(m.getSender().getProfilePicUrl())
                        .receiverUsername(m.getReceiver().getUsername())
                        .content(m.getContent())
                        .sentAt(m.getSentAt())
                        .build())
                .collect(Collectors.toList());
    }
}
