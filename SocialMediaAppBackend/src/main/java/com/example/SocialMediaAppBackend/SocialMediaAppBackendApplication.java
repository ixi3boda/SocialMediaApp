package com.example.SocialMediaAppBackend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import javax.sql.DataSource;
import java.sql.Connection;

@SpringBootApplication
public class SocialMediaAppBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(SocialMediaAppBackendApplication.class, args);
	}

	@Bean
	CommandLineRunner forceDbInit(DataSource ds) {
		return args -> {
			try (Connection con = ds.getConnection()) {
				System.out.println("✅ Connected to: " + con.getMetaData().getURL());
				System.out.println("Driver: " + con.getMetaData().getDriverName());
			}
		};
	}

}
