package com.careerpilot.service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.careerpilot.model.User;
import com.careerpilot.repository.UserRepository;

@Service
public class AuthService {
	@Autowired
	private UserRepository userRepository;

	private BCryptPasswordEncoder encoder =
	        new BCryptPasswordEncoder();
	// Register User
	public String register(User user) {

		User existingUser = userRepository.findByEmail(user.getEmail());

		if (existingUser != null) {

			System.out.println("User already exists");

			return "Email already registered";
		}

		System.out.println("New User");

		user.setRole("CANDIDATE");

		user.setPassword(
		        encoder.encode(
		                user.getPassword()));

		int result =
		        userRepository.saveUser(user);
		if (result > 0) {
			return "User Registered Successfully";
		}

		return "Registration Failed";
	}

	// Login User
	public User login(
	        String email,
	        String password) {

	    User user =
	            userRepository.findByEmail(
	                    email);

	    if(user == null) {

	        throw new RuntimeException(
	                "User Not Found");
	    }

	    if(!encoder.matches(
	            password,
	            user.getPassword())) {

	        throw new RuntimeException(
	                "Invalid Password");
	    }

	    System.out.println(
	            "User Found: "
	            + user.getEmail());

	    return user;
	}
}