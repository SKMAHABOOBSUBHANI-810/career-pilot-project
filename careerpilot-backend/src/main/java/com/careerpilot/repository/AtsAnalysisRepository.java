package com.careerpilot.repository;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.careerpilot.model.AtsAnalysis;
import com.careerpilot.model.AtsComparison;
import com.careerpilot.model.AtsLeaderboard;

@Repository
public class AtsAnalysisRepository {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	public int saveAnalysis(AtsAnalysis analysis) {

		System.out.println(
				"================================");

		System.out.println(
				"resume_id = "
				+ analysis.getResumeId());

		System.out.println(
				"job_description_id = "
				+ analysis.getJobDescriptionId());

		System.out.println(
				"ats_score = "
				+ analysis.getAtsScore());

		System.out.println(
				"matched_keywords = "
				+ analysis.getMatchedKeywords());

		System.out.println(
				"missing_keywords = "
				+ analysis.getMissingKeywords());

		System.out.println(
				"================================");

		String sql =
				"INSERT INTO ats_analysis(resume_id,job_description_id,ats_score,matched_keywords,missing_keywords,recruiter_feedback) VALUES(?,?,?,?,?,?)";

		return jdbcTemplate.update(
				sql,
				analysis.getResumeId(),
				analysis.getJobDescriptionId(),
				analysis.getAtsScore(),
				analysis.getMatchedKeywords(),
				analysis.getMissingKeywords(),
				analysis.getRecruiterFeedback());
	}

	public List<AtsAnalysis> getAllAnalysis() {

		String sql =
				"SELECT * FROM ats_analysis";

		return jdbcTemplate.query(
				sql,
				(rs, rowNum) -> {

					AtsAnalysis analysis =
							new AtsAnalysis();

					analysis.setId(
							rs.getInt("id"));

					analysis.setResumeId(
							rs.getInt("resume_id"));

					analysis.setJobDescriptionId(
							rs.getInt("job_description_id"));

					analysis.setAtsScore(
							rs.getInt("ats_score"));

					analysis.setMatchedKeywords(
							rs.getString("matched_keywords"));

					analysis.setMissingKeywords(
							rs.getString("missing_keywords"));

					analysis.setRecruiterFeedback(
							rs.getString("recruiter_feedback"));

					return analysis;
				});
	}

	public List<AtsComparison> compareScores() {

		String sql =
				"SELECT resume_id, ats_score FROM ats_analysis";

		return jdbcTemplate.query(
				sql,
				(rs, rowNum) -> {

					AtsComparison comparison =
							new AtsComparison();

					comparison.setResumeId(
							rs.getInt("resume_id"));

					comparison.setAtsScore(
							rs.getInt("ats_score"));

					return comparison;
				});
	}

	public AtsLeaderboard getBestResume() {

		String sql =
				"""
				SELECT resume_id,
					   ats_score
				FROM ats_analysis
				ORDER BY ats_score DESC
				LIMIT 1
				""";

		List<AtsLeaderboard> results =
				jdbcTemplate.query(
				sql,
				(rs, rowNum) -> {

					AtsLeaderboard leader =
							new AtsLeaderboard();

					leader.setResumeId(
							rs.getInt("resume_id"));

					leader.setAtsScore(
							rs.getInt("ats_score"));

					return leader;
				});

		if(results.isEmpty()) {

			AtsLeaderboard leader =
					new AtsLeaderboard();

			leader.setResumeId(0);

			leader.setAtsScore(0);

			return leader;
		}

		return results.get(0);
	}

	public int clearHistory() {

		String sql =
				"DELETE FROM ats_analysis";

		return jdbcTemplate.update(
				sql);
	}

	public Integer checkResumeExists(
			int resumeId) {

		String sql =
				"SELECT COUNT(*) FROM resumes WHERE id=?";

		return jdbcTemplate.queryForObject(
				sql,
				Integer.class,
				resumeId);
	}
	public List<AtsAnalysis> getAnalysisByUserId(int userId) {

	    String sql =
	            "SELECT a.* FROM ats_analysis a " +
	            "JOIN resumes r ON a.resume_id = r.id " +
	            "WHERE r.user_id = ? " +
	            "ORDER BY a.id DESC";

	    return jdbcTemplate.query(
	            sql,
	            (rs, rowNum) -> {

	                AtsAnalysis analysis = new AtsAnalysis();

	                analysis.setId(rs.getInt("id"));
	                analysis.setResumeId(rs.getInt("resume_id"));
	                analysis.setJobDescriptionId(rs.getInt("job_description_id"));
	                analysis.setAtsScore(rs.getInt("ats_score"));
	                analysis.setMatchedKeywords(rs.getString("matched_keywords"));
	                analysis.setMissingKeywords(rs.getString("missing_keywords"));
	                analysis.setRecruiterFeedback(rs.getString("recruiter_feedback"));

	                return analysis;
	            },
	            userId);
	}

	public int clearHistoryByUserId(int userId) {

	    String sql =
	            "DELETE a FROM ats_analysis a " +
	            "JOIN resumes r ON a.resume_id = r.id " +
	            "WHERE r.user_id = ?";

	    return jdbcTemplate.update(sql, userId);
	}
	public List<AtsComparison> compareScoresByUserId(int userId) {

	    String sql =
	            "SELECT a.resume_id, a.ats_score " +
	            "FROM ats_analysis a " +
	            "JOIN resumes r ON a.resume_id = r.id " +
	            "WHERE r.user_id = ? " +
	            "ORDER BY a.id DESC";

	    return jdbcTemplate.query(
	            sql,
	            (rs, rowNum) -> {
	                AtsComparison comparison = new AtsComparison();
	                comparison.setResumeId(rs.getInt("resume_id"));
	                comparison.setAtsScore(rs.getInt("ats_score"));
	                return comparison;
	            },
	            userId);
	}

	public AtsLeaderboard getBestResumeByUserId(int userId) {

	    String sql =
	            "SELECT a.resume_id, a.ats_score " +
	            "FROM ats_analysis a " +
	            "JOIN resumes r ON a.resume_id = r.id " +
	            "WHERE r.user_id = ? " +
	            "ORDER BY a.ats_score DESC, a.id DESC " +
	            "LIMIT 1";

	    List<AtsLeaderboard> results =
	            jdbcTemplate.query(
	            sql,
	            (rs, rowNum) -> {
	                AtsLeaderboard leader = new AtsLeaderboard();
	                leader.setResumeId(rs.getInt("resume_id"));
	                leader.setAtsScore(rs.getInt("ats_score"));
	                return leader;
	            },
	            userId);

	    if (results.isEmpty()) {
	        AtsLeaderboard leader = new AtsLeaderboard();
	        leader.setResumeId(0);
	        leader.setAtsScore(0);
	        return leader;
	    }

	    return results.get(0);
	}
}