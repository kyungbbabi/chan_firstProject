package com.example.chanproject01.service;

import com.example.chanproject01.dto.portfolio.PortfolioPageResponseDto;
import com.example.chanproject01.dto.portfolio.PortfolioRequestDto;
import com.example.chanproject01.dto.portfolio.PortfolioResponseDto;
import com.example.chanproject01.entity.Portfolio;
import com.example.chanproject01.repository.PortfolioRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final ObjectMapper objectMapper;

    // 목록 조회
    @Transactional(readOnly = true)
    public PortfolioPageResponseDto getPortfolios(int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<Portfolio> portfolioPage = portfolioRepository.findAll(pageable);
        List<PortfolioResponseDto> portfolios = portfolioPage.getContent().stream()
                .map(this::convertToResponseDto)
                .collect(Collectors.toList());

        return PortfolioPageResponseDto.builder()
                .portfolios(portfolios)
                .totalPortfolios(portfolioPage.getTotalElements())
                .currentPage(page)
                .totalPages(portfolioPage.getTotalPages())
                .build()
                ;
    }

    // 개별 조회
    @Transactional(readOnly = true)
    public PortfolioResponseDto getPortfolio(Long id) {

        Portfolio portfolio = portfolioRepository.findById(id).orElseThrow(() -> new RuntimeException("Portfolio not found : " + id));
        return  convertToResponseDto(portfolio);

    }

    // 작성
    @Transactional
    public PortfolioResponseDto createPortfolio(PortfolioRequestDto requestDto) {

        String contentImagesJson = convertListToJson(requestDto.getContentImageUrls());

        Portfolio portfolio = Portfolio.builder()
                .title(requestDto.getTitle())
                .description(requestDto.getDescription())
                .content(requestDto.getContent())
                .projectType(requestDto.getProjectType())
                .thumbnail(requestDto.getThumbnailUrl())
                .imageUrls(requestDto.getImageUrls())
                .author(requestDto.getAuthor())
                .contentImages(contentImagesJson)
                .build();

        Portfolio savedPortfolio = portfolioRepository.save(portfolio);
        return convertToResponseDto(savedPortfolio);

    }

    // 수정
    @Transactional
    public PortfolioResponseDto updatePortfolio(Long id, PortfolioRequestDto requestDto) {

        Portfolio portfolio = portfolioRepository.findById(id).orElseThrow(() -> new RuntimeException("Portfolio not found : " + id));
        String contentImagesJson = convertListToJson(requestDto.getContentImageUrls());

        Portfolio updatedPortfolio = Portfolio.builder()
                .id(portfolio.getId())
                .title(requestDto.getTitle())
                .description(requestDto.getDescription())
                .content(requestDto.getContent())
                .projectType(requestDto.getProjectType())
                .thumbnail(requestDto.getThumbnailUrl())
                .imageUrls(requestDto.getImageUrls())
                .author(requestDto.getAuthor())
                .contentImages(contentImagesJson)
                .build();

        Portfolio savedPortfolio = portfolioRepository.save(updatedPortfolio);
        return convertToResponseDto(savedPortfolio);

    }

    // 삭제
    @Transactional
    public void deletePortfolio(Long id) {
        if (!portfolioRepository.existsById(id)) {
            throw new RuntimeException("Portfolio not found : " + id);
        }
        portfolioRepository.deleteById(id);
    }

    // Entity -> ResponseDto
    public PortfolioResponseDto convertToResponseDto(Portfolio portfolio) {

        List<String> contentImages = convertJsonToList(portfolio.getContentImages());

        return PortfolioResponseDto.builder()
                .id(portfolio.getId())
                .title(portfolio.getTitle())
                .description(portfolio.getDescription())
                .content(portfolio.getContent())
                .projectType(portfolio.getProjectType())
                .thumbnailUrl(portfolio.getThumbnail())
                .imageUrls(portfolio.getImageUrls())
                .author(portfolio.getAuthor())
                .contentImages(contentImages)
                .createdAt(portfolio.getCreatedAt())
                .viewCount(portfolio.getViewCount())
                .build();
    }

    // List -> JSON
    private String convertListToJson(List<String> list) {
        if (list == null || list.isEmpty()) {
            return "[]";
        }
        try {
            return objectMapper.writeValueAsString(list);
        } catch ( JsonProcessingException e) {
            return "[]";
        }
    }

    // JSON -> List
    private List<String> convertJsonToList(String json) {
        if (json == null || json.isEmpty()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch ( JsonProcessingException e) {
            return new ArrayList<>();
        }

    }

}
