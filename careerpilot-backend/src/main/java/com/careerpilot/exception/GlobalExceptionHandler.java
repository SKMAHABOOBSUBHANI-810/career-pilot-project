package com.careerpilot.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String,String>>
            handleException(Exception ex){

        Map<String,String> response =
                new HashMap<>();

        response.put(
                "message",
                ex.getMessage());

        return ResponseEntity
                .badRequest()
                .body(response);
    }
}