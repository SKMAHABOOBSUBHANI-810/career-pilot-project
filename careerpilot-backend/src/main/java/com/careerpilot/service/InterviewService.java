package com.careerpilot.service;
import com.careerpilot.model.Notification;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.careerpilot.model.Interview;
import com.careerpilot.repository.InterviewRepository;

@Service
public class InterviewService {

	@Autowired
	private InterviewRepository interviewRepository;
	@Autowired
	private NotificationService notificationService;
	public String scheduleInterview(
			Interview interview) {

		if (interview.getStatus() == null ||
				interview.getStatus().isEmpty()) {

			interview.setStatus(
					"Scheduled");
		}

		int result =
		        interviewRepository.saveInterview(
		                interview);

		if(result > 0) {

		    Notification notification =
		            new Notification();

		    notification.setUserId(
		            interview.getUserId());

		    notification.setTitle(
		            "Interview Scheduled");

		    notification.setMessage(
		            "Your interview with "
		            + interview.getCompanyName()
		            + " is scheduled on "
		            + interview.getInterviewDate());

		    notificationService
		            .saveNotification(
		                    notification);
		}

		if(result > 0) {

			return "Interview Scheduled Successfully";
		}

		return "Interview Scheduling Failed";
	}

	public List<Interview> getInterviewsByUserId(
			int userId) {

		return interviewRepository
				.getInterviewsByUserId(userId);
	}

	public String updateInterviewStatus(
			int interviewId,
			String status) {

		int result =
				interviewRepository
						.updateInterviewStatus(
								interviewId,
								status);

		if(result > 0) {

			return "Interview Status Updated Successfully";
		}

		return "Interview Status Update Failed";
	}

	public String updateFeedback(
			int interviewId,
			String feedback) {

		int result =
				interviewRepository
						.updateFeedback(
								interviewId,
								feedback);

		if(result > 0) {

			return "Interview Feedback Updated Successfully";
		}

		return "Interview Feedback Update Failed";
	}

	public String deleteInterview(
			int interviewId) {

		int result =
				interviewRepository
						.deleteInterview(
								interviewId);

		if(result > 0) {

			return "Interview Deleted Successfully";
		}

		return "Interview Not Found";
	}

	public List<Interview> searchByCompany(
			String companyName) {

		return interviewRepository
				.searchByCompany(
						companyName);
	}
}