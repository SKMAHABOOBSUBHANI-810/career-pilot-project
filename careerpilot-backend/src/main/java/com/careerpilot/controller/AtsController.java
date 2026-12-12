package com.careerpilot.controller;

import com.careerpilot.model.Resume;
import com.careerpilot.service.ResumeService;
import java.io.File;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.careerpilot.model.AtsAnalysis;
import com.careerpilot.model.AtsComparison;
import com.careerpilot.model.AtsLeaderboard;
import com.careerpilot.model.AtsRequest;
import com.careerpilot.model.AtsResult;
import com.careerpilot.model.PdfAtsRequest;
import com.careerpilot.service.AtsService;

@RestController
@RequestMapping("/api/ats")
@CrossOrigin("*")
public class AtsController {

	@Autowired
	private AtsService atsService;

	@Autowired
	private ResumeService resumeService;

	@PostMapping
	public String saveAnalysis(
			@RequestBody AtsAnalysis analysis) {

		return atsService.saveAnalysis(analysis);
	}

	@PostMapping("/analyze")
	public AtsResult analyzeResume(
			@RequestBody AtsRequest request) {

		return atsService.analyzeResume(
				request.getResumeText(),
				request.getJobDescription());
	}

	@PostMapping("/analyze-pdf")
	public AtsResult analyzePdfResume(
			@RequestBody PdfAtsRequest request)
			throws Exception {

		return atsService.analyzePdfResume(
				request.getPdfPath(),
				request.getJobDescription(),
				1);
	}

	@PostMapping("/upload")
	public AtsResult uploadResume(
			@RequestParam("resume") MultipartFile resume,
			@RequestParam("jobDescription") String jobDescription,
			@RequestParam("userId") int userId)
			throws Exception {

		File tempFile = File.createTempFile("resume", ".pdf");
		resume.transferTo(tempFile);

		Resume resumeRecord = new Resume();
		resumeRecord.setUserId(userId);
		resumeRecord.setResumeName(resume.getOriginalFilename());
		resumeRecord.setFilePath(tempFile.getAbsolutePath());
		resumeRecord.setVersionNumber(1);

		resumeService.saveResume(resumeRecord);

		return atsService.analyzePdfResume(
				tempFile.getAbsolutePath(),
				jobDescription,
				userId);
	}

	@GetMapping("/history")
	public List<AtsAnalysis> getHistory(
			@RequestParam(required = false) Integer userId) {

		if (userId != null) {
			return atsService.getAnalysisByUserId(userId);
		}
		return atsService.getAllAnalysis();
	}

	@GetMapping("/compare")
	public List<AtsComparison> compareScores(
	        @RequestParam(required = false) Integer userId) {

	    if (userId != null) {
	        return atsService.compareScoresByUserId(userId);
	    }
	    return atsService.compareScores();
	}

	@GetMapping("/best-resume")
	public AtsLeaderboard getBestResume(
	        @RequestParam(required = false) Integer userId) {

	    if (userId != null) {
	        return atsService.getBestResumeByUserId(userId);
	    }
	    return atsService.getBestResume();
	}
	

	@DeleteMapping("/history")
	public String clearHistory(
			@RequestParam(required = false) Integer userId) {

		if (userId != null) {
			return atsService.clearHistoryByUserId(userId);
		}
		return atsService.clearHistory();
	}
	
}