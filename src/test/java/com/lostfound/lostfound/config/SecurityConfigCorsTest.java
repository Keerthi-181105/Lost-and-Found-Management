package com.lostfound.lostfound.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SecurityConfigCorsTest {

    @Test
    void allowsConfiguredDeploymentOriginsAndPatchRequests() {
        var source = new SecurityConfig(
                null, null, "http://localhost:5173, https://keerthi-181105.github.io")
                .corsConfigurationSource();
        var request = new MockHttpServletRequest("GET", "/api/items");
        CorsConfiguration configuration = source.getCorsConfiguration(request);

        assertEquals(
                List.of("http://localhost:5173", "https://keerthi-181105.github.io"),
                configuration.getAllowedOrigins());
        assertTrue(configuration.getAllowedMethods().contains("PATCH"));
    }
}
