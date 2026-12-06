package com.careerpilot.model;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DashboardRepository {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	public DashboardStats getDashboardStats(int userId) {
	    DashboardStats stats = new DashboardStats();

	    // 1. Total Applications (for this user)
	    Integer totalApplications = jdbcTemplate.queryForObject(
	        "SELECT COUNT(*) FROM applications WHERE user_id = ?",
	        Integer.class,
	        userId
	    );
	    stats.setTotalApplications(totalApplications != null ? totalApplications : 0);

	    // 2. Selected Jobs (case-insensitive for this user)
	    Integer selectedApplications = jdbcTemplate.queryForObject(
	        "SELECT COUNT(*) FROM applications WHERE user_id = ? AND UPPER(status) IN ('SELECTED', 'OFFER')",
	        Integer.class,
	        userId
	    );
	    stats.setSelectedApplications(selectedApplications != null ? selectedApplications : 0);

	    // 3. Rejected Applications (case-insensitive for this user)
	    Integer rejectedApplications = jdbcTemplate.queryForObject(
	        "SELECT COUNT(*) FROM applications WHERE user_id = ? AND UPPER(status) = 'REJECTED'",
	        Integer.class,
	        userId
	    );
	    stats.setRejectedApplications(rejectedApplications != null ? rejectedApplications : 0);

	    // 4. Total Interviews (for this user)
	    Integer totalInterviews = jdbcTemplate.queryForObject(
	        "SELECT COUNT(*) FROM interviews WHERE user_id = ?",
	        Integer.class,
	        userId
	    );
	    stats.setTotalInterviews(totalInterviews != null ? totalInterviews : 0);

	 // 5. Total ATS Analyses for this user
	    Integer totalResumeAnalyses = jdbcTemplate.queryForObject(
	        "SELECT COUNT(*) FROM ats_analysis a JOIN resumes r ON a.resume_id = r.id WHERE r.user_id = ?",
	        Integer.class,
	        userId
	    );
	    stats.setTotalResumeAnalyses(totalResumeAnalyses != null ? totalResumeAnalyses : 0);

	    // 6. Latest ATS Score for this user
	    Integer averageAtsScore = jdbcTemplate.queryForObject(
	        "SELECT IFNULL((SELECT a.ats_score FROM ats_analysis a JOIN resumes r ON a.resume_id = r.id WHERE r.user_id = ? ORDER BY a.id DESC LIMIT 1), 0)",
	        Integer.class,
	        userId
	    );
	    stats.setAverageAtsScore(averageAtsScore != null ? averageAtsScore : 0);

	    return stats;
	}
}