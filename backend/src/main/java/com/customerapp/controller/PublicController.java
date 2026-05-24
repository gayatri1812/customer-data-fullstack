package com.customerapp.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class PublicController {

    @GetMapping({"/","/index.html","/health"})
    public Map<String, String> root() {
        return Map.of("status", "ok");
    }
}
