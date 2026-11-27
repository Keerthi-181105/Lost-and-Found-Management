package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.model.ItemStatus;
import com.lostfound.lostfound.model.ItemType;
import com.lostfound.lostfound.service.ClaimService;
import com.lostfound.lostfound.service.ItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HomeController {

    private final ItemService itemService;
    private final ClaimService claimService;

    public HomeController(ItemService itemService, ClaimService claimService) {
        this.itemService = itemService;
        this.claimService = claimService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getPublicStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFound", itemService.countByType(ItemType.FOUND));
        stats.put("totalLost", itemService.countByType(ItemType.LOST));
        stats.put("totalReturned", itemService.countByStatus(ItemStatus.RETURNED));
        stats.put("recentItems", itemService.getRecentItems());
        return ResponseEntity.ok(stats);
    }
}
