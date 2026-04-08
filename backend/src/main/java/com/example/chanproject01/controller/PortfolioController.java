package com.example.chanproject01.controller;

import com.example.chanproject01.dto.portfolio.PortfolioPageResponseDto;
import com.example.chanproject01.dto.portfolio.PortfolioRequestDto;
import com.example.chanproject01.dto.portfolio.PortfolioResponseDto;
import com.example.chanproject01.service.ImageUploadService;
import com.example.chanproject01.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/portfolio")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
public class PortfolioController {

    private final PortfolioService portfolioService;
    private final ImageUploadService imageUploadService;

    // 목록 조회
    @GetMapping
    public ResponseEntity<PortfolioPageResponseDto> getPortfolios(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {

                System.out.println("목록: " + page + ", size: " + size);
                PortfolioPageResponseDto res = portfolioService.getPortfolios(page, size);
                System.out.println(res);
                return ResponseEntity.ok(res);

    }

    // 개별 조회
    @GetMapping("/{id}")
    public ResponseEntity<PortfolioResponseDto> getPortfolio(@PathVariable Long id) {

        System.out.println("조회 api: " + id);
        PortfolioResponseDto res = portfolioService.getPortfolio(id);

        return ResponseEntity.ok(res);

    }

    // 생성
    @PostMapping
    public ResponseEntity<PortfolioResponseDto> createPortfolio(@RequestParam PortfolioRequestDto requestDto) {

        System.out.println("create api");
        PortfolioResponseDto res = portfolioService.createPortfolio(requestDto);

        return ResponseEntity.ok(res);

    }

    // 수정
    @PutMapping("/{id}")
    public ResponseEntity<PortfolioResponseDto> updatePortfolio(@PathVariable Long id, @RequestBody PortfolioRequestDto requestDto) {

        System.out.println("update api: " + id);
        PortfolioResponseDto res = portfolioService.updatePortfolio(id, requestDto);

        return ResponseEntity.ok(res);

    }

    // 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePortfolio(@PathVariable Long id) {

        System.out.println("delete api: " + id);
        portfolioService.deletePortfolio(id);

        return ResponseEntity.ok().build();

    }

    // 썸네일 이미지
    @PostMapping("/upload/thumbnail")
    public ResponseEntity<Map<String, String>> uploadThumbnail(@RequestParam MultipartFile file) {

        try {
            String imageUrl = imageUploadService.uploadThumbnail(file);
            Map<String, String> res = new HashMap<>();
            res.put("imageUrl", imageUrl);
            return ResponseEntity.ok(res);
        } catch (IOException e) {
            Map<String, String> errorRes = new HashMap<>();
            errorRes.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorRes);
        }

    }

    // 본문 이미지
    @PostMapping("/upload/content")
    public ResponseEntity<Map<String, String>> uploadContentImage(@RequestParam MultipartFile file) {

        try {
            String imageUrl = imageUploadService.uploadContentImage(file);
            Map<String, String> res = new HashMap<>();
            res.put("imageUrl", imageUrl);
            return ResponseEntity.ok(res);
        } catch (IOException e) {
            Map<String, String> errorRes = new HashMap<>();
            errorRes.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorRes);
        }

    }


}
