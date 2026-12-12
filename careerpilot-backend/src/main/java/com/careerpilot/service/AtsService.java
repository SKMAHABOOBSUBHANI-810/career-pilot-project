package com.careerpilot.service;
import com.careerpilot.service.ResumeService;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.careerpilot.model.AtsAnalysis;
import com.careerpilot.model.AtsComparison;
import com.careerpilot.model.AtsLeaderboard;
import com.careerpilot.model.AtsResult;
import com.careerpilot.repository.AtsAnalysisRepository;
import com.careerpilot.util.PdfTextExtractor;
import com.careerpilot.util.ResumeQualityAnalyzer;
import com.careerpilot.util.ResumeSectionChecker;
import com.careerpilot.util.SkillExtractor;

@Service
public class AtsService {

	@Autowired
	private AtsAnalysisRepository repository;
	@Autowired
	private ResumeService resumeService;
	public String saveAnalysis(AtsAnalysis analysis) {

		int result =
				repository.saveAnalysis(
						analysis);

		if(result > 0) {
			return "ATS Analysis Saved Successfully";
		}

		return "ATS Analysis Save Failed";
	}

	public AtsResult analyzeResume(
			String resumeText,
			String jobDescription, int userId) {

		AtsResult result =
				new AtsResult();

		List<String> resumeSkills =
				SkillExtractor.extractSkills(
						resumeText);

		List<String> jdSkills =
				SkillExtractor.extractSkills(
						jobDescription);

		List<String> matchedSkills =
				new ArrayList<>();

		List<String> missingSkills =
				new ArrayList<>();

		for(String skill : jdSkills) {

			if(resumeSkills.contains(skill)) {

				matchedSkills.add(skill);

			} else {

				missingSkills.add(skill);
			}
		}

		int skillMatchPercentage = 0;

		if(!jdSkills.isEmpty()) {

			skillMatchPercentage =
					(matchedSkills.size() * 100)
							/ jdSkills.size();
		}

		result.setSkillMatchPercentage(
				skillMatchPercentage);

		int sectionScore =
				ResumeSectionChecker
				.calculateSectionScore(
						resumeText);

		result.setResumeQualityScore(
				sectionScore);

		int projectScore =
				ResumeQualityAnalyzer
				.calculateProjectScore(
						resumeText);

		result.setProjectScore(
				projectScore);

		int experienceScore =
				ResumeQualityAnalyzer
				.calculateExperienceScore(
						resumeText);

		result.setExperienceScore(
				experienceScore);

		int achievementScore =
				ResumeQualityAnalyzer
				.calculateAchievementScore(
						resumeText);

		result.setAchievementScore(
				achievementScore);

		int atsScore =
				(int)(
				(skillMatchPercentage * 0.50)
				+ sectionScore
				+ projectScore
				+ experienceScore
				+ achievementScore);

		if(atsScore > 100) {
			atsScore = 100;
		}

		result.setAtsScore(
				atsScore);

		result.setMatchedKeywords(
				String.join(
						", ",
						matchedSkills));

		result.setMissingKeywords(
				String.join(
						", ",
						missingSkills));

		StringBuilder strengths =
				new StringBuilder();

		if(!matchedSkills.isEmpty()) {

			strengths.append(
					"Relevant skills found: ")
					.append(
							String.join(
									", ",
									matchedSkills))
					.append(". ");
		}

		if(projectScore >= 15) {

			strengths.append(
					"Strong technical projects detected. ");
		}

		if(experienceScore >= 12) {

			strengths.append(
					"Good use of action-oriented experience descriptions. ");
		}

		if(achievementScore >= 8) {

			strengths.append(
					"Resume includes measurable achievements. ");
		}

		if(strengths.length() == 0) {

			strengths.append(
					"Basic resume structure detected.");
		}

		result.setStrengths(
				strengths.toString());

		StringBuilder weaknesses =
				new StringBuilder();

		if(!missingSkills.isEmpty()) {

			weaknesses.append(
					"Missing skills: ")
					.append(
							String.join(
									", ",
									missingSkills))
					.append(". ");
		}

		if(sectionScore < 25) {

			weaknesses.append(
					"Resume is missing important sections. ");
		}

		if(achievementScore < 5) {

			weaknesses.append(
					"Few quantified achievements detected. ");
		}

		if(experienceScore < 8) {

			weaknesses.append(
					"Experience descriptions can be improved. ");
		}

		result.setWeaknesses(
				weaknesses.toString());

		StringBuilder recommendations =
		        new StringBuilder();

		recommendations.append(
		        "AI Career Assessment: ");

		if(skillMatchPercentage >= 80) {

		    recommendations.append(
		            "Your resume is strongly aligned with the job description and demonstrates good technical relevance. Focus on improving project impact, measurable achievements and interview preparation to increase recruiter interest. ");
		}
		else if(skillMatchPercentage >= 60) {

		    recommendations.append(
		            "Your profile partially aligns with this role. Addressing a few important gaps could significantly improve ATS ranking and interview opportunities. ");
		}
		else {

		    recommendations.append(
		            "There is a noticeable gap between your profile and the job requirements. Prioritise acquiring the most requested skills before targeting similar roles. ");
		}

		if(missingSkills.contains("rest api")) {

		    recommendations.append(
		            "REST API development is expected for most Java Backend and Full Stack positions. Build a Spring Boot project featuring authentication, exception handling, CRUD operations and database integration. ");
		}

		if(missingSkills.contains("mysql")
		        || missingSkills.contains("postgresql")) {

		    recommendations.append(
		            "Your database experience is not clearly visible. Strengthen your profile with projects involving schema design, SQL joins, stored procedures, indexing and query optimisation. ");
		}

		if(missingSkills.contains("git")
		        || missingSkills.contains("github")) {

		    recommendations.append(
		            "Recruiters expect familiarity with collaborative development workflows. Demonstrate Git usage through active GitHub repositories, pull requests, branching strategies and meaningful commit history. ");
		}

		if(missingSkills.contains("linux")) {

		    recommendations.append(
		            "Many companies assess Linux fundamentals during interviews. Gain hands-on experience with shell commands, process management, file permissions and deployment-related tasks. ");
		}

		if(missingSkills.contains("aws")
		        || missingSkills.contains("azure")) {

		    recommendations.append(
		            "Cloud deployment experience can significantly improve recruiter appeal. Consider deploying one of your projects on AWS or Azure and document the architecture and deployment process on your resume. ");
		}

		if(projectScore < 15) {

		    recommendations.append(
		            "Your projects section should better demonstrate problem-solving ability. Focus on projects with real-world use cases, measurable outcomes and clearly documented technical challenges. ");
		}

		if(experienceScore < 8) {

		    recommendations.append(
		            "Experience descriptions should emphasise achievements rather than responsibilities. Begin statements with strong action verbs and include measurable impact wherever possible. ");
		}

		if(achievementScore < 5) {

		    recommendations.append(
		            "Your resume would benefit from more quantifiable accomplishments. Include statistics, performance improvements, automation gains, user impact or other measurable results. ");
		}

		if(sectionScore < 25) {

		    recommendations.append(
		            "Resume structure should be strengthened by including a Professional Summary, Skills, Projects, Experience, Education, Certifications and Achievements section. ");
		}

		recommendations.append(
		        "Priority Action Plan: Focus first on the highest-impact missing skills, strengthen project quality, quantify achievements and tailor your resume specifically to each job description before applying.");

		result.setRecommendations(
		        recommendations.toString());

		int predictedScore =
				atsScore +
				(missingSkills.size() * 5);

		if(predictedScore > 100) {
			predictedScore = 100;
		}

		result.setPredictedScore(
				predictedScore);

		if(atsScore >= 85) {

			result.setRecruiterFeedback(
					"Excellent profile. Resume demonstrates strong technical relevance and recruiter appeal.");

		} else if(atsScore >= 70) {

			result.setRecruiterFeedback(
					"Good profile. Improving missing skills and achievements can significantly increase interview chances.");

		} else {

			result.setRecruiterFeedback(
					"Resume requires improvement. Focus on skills, projects, measurable achievements and experience descriptions.");
		}

		/*
		 * SAVE EVERY ANALYSIS
		 */

		AtsAnalysis analysis =
		        new AtsAnalysis();

		Integer latestResumeId =
		        resumeService
		        .getLatestResumeIdByUser(
		                userId);

		if(latestResumeId == null){

		    throw new RuntimeException(
		            "No resume found for user "
		            + userId);
		}

		analysis.setResumeId(
		        latestResumeId);

		System.out.println(
		        "Latest Resume ID = "
		        + latestResumeId);

		analysis.setJobDescriptionId(
		        1);

		analysis.setAtsScore(
				result.getAtsScore());

		analysis.setMatchedKeywords(
				result.getMatchedKeywords());

		analysis.setMissingKeywords(
				result.getMissingKeywords());

		analysis.setRecruiterFeedback(
				result.getRecruiterFeedback());
		System.out.println(
				"Resume ID Sent = "
				+ analysis.getResumeId());
		repository.saveAnalysis(
				analysis);

		return result;
	}

	public AtsResult analyzePdfResume(
	        String pdfPath,
	        String jobDescription,
	        int userId)
	        throws Exception {

	    System.out.println(
	            "ATS Upload Started");

	    System.out.println(
	            "User ID = " + userId);

	    String resumeText =
	            PdfTextExtractor.extractText(
	                    pdfPath);

	    System.out.println(
	            "Resume Text Length = "
	            + resumeText.length());

	    AtsResult result =
	            analyzeResume(
	                    resumeText,
	                    jobDescription,
	                    userId);

	    System.out.println(
	            "ATS Score = "
	            + result.getAtsScore());

	    return result;
	}

	public List<AtsAnalysis> getAllAnalysis() {

		return repository
				.getAllAnalysis();
	}

	public List<AtsComparison> compareScores() {

		return repository
				.compareScores();
	}

	public AtsLeaderboard getBestResume() {

		return repository
				.getBestResume();
	}
	public String clearHistory() {

		int result =
				repository.clearHistory();

		return result >= 0
				? "ATS History Cleared"
				: "Failed";
	}


	

	public AtsResult analyzePdfResume(
	        String absolutePath,
	        String jobDescription)
	        throws Exception {

	    return analyzePdfResume(
	            absolutePath,
	            jobDescription,
	            1
	    );
	}

	public AtsResult analyzeResume(
	        String resumeText,
	        String jobDescription) {

	    return analyzeResume(
	            resumeText,
	            jobDescription,
	            1
	    );
	}
	public List<AtsAnalysis> getAnalysisByUserId(int userId) {
	    return repository.getAnalysisByUserId(userId);
	}

	public String clearHistoryByUserId(int userId) {
	    int result = repository.clearHistoryByUserId(userId);
	    return result >= 0 ? "ATS History Cleared" : "Failed";
	}
	public List<AtsComparison> compareScoresByUserId(int userId) {
	    return repository.compareScoresByUserId(userId);
	}

	public AtsLeaderboard getBestResumeByUserId(int userId) {
	    return repository.getBestResumeByUserId(userId);
	}

	
}