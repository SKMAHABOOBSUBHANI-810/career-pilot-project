package com.careerpilot.controller;
import org.springframework.web.bind.annotation.RequestMethod;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.careerpilot.model.FeedbackRequest;
import com.careerpilot.model.Interview;
import com.careerpilot.model.InterviewStatusRequest;
import com.careerpilot.service.InterviewService;

@RestController
@RequestMapping("/api/interviews")
@CrossOrigin(
	    origins = "*",
	    allowedHeaders = "*",
	    methods = {
	        RequestMethod.GET,
	        RequestMethod.POST,
	        RequestMethod.PUT,
	        RequestMethod.DELETE,
	        RequestMethod.OPTIONS
	    }
	)
public class InterviewController {

	@Autowired
	private InterviewService interviewService;

	@PostMapping
	public String scheduleInterview(
			@RequestBody Interview interview) {

		return interviewService.scheduleInterview(interview);
	}

	@GetMapping("/user/{userId}")
	public List<Interview> getInterviewsByUserId(
			@PathVariable int userId) {

		return interviewService.getInterviewsByUserId(userId);
	}

	@PutMapping("/{interviewId}/status")
	public String updateInterviewStatus(
			@PathVariable int interviewId,
			@RequestBody InterviewStatusRequest request) {

		return interviewService.updateInterviewStatus(
				interviewId,
				request.getStatus());
	}

	@PutMapping("/{interviewId}/feedback")
	public String updateFeedback(
			@PathVariable int interviewId,
			@RequestBody FeedbackRequest request) {

		return interviewService.updateFeedback(
				interviewId,
				request.getFeedback());
	}

	@DeleteMapping("/{interviewId}")
	public String deleteInterview(
			@PathVariable int interviewId) {

		return interviewService.deleteInterview(
				interviewId);
	}

	@GetMapping("/company/{companyName}")
	public List<Interview> searchByCompany(
			@PathVariable String companyName) {

		return interviewService.searchByCompany(
				companyName);
	}
}