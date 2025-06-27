package com.shop.cartservice.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import java.util.*;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final WebClient webClient = WebClient.create("https://dummyjson.com");
    // In-memory cache for products, keyed by product ID
    private final Map<Integer, Map<String, Object>> products = new HashMap<>();

    // Helper method to preload all products into cache (called on first request)
    private synchronized void preloadProductsIfNeeded() {
        if (!products.isEmpty())
            return;
        int limit = 100; // DummyJSON max per request
        int total = Integer.MAX_VALUE;
        int skipLocal = 0;
        while (skipLocal < total) {
            final int currentSkip = skipLocal;
            Map<String, Object> response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/products")
                            .queryParam("limit", limit)
                            .queryParam("skip", currentSkip)
                            .build())
                    .retrieve()
                    .bodyToMono(new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {
                    })
                    .block(); // Blocking is OK for preload at startup or first request
            if (response == null)
                break;
            List<Map<String, Object>> productList = (List<Map<String, Object>>) response.get("products");
            if (productList == null || productList.isEmpty())
                break;
            for (Map<String, Object> product : productList) {
                Integer id = (Integer) product.get("id");
                products.put(id, product);
            }
            Object totalObj = response.get("total");
            if (totalObj instanceof Number) {
                total = ((Number) totalObj).intValue();
            }
            skipLocal += limit;
        }
        System.out.println("Preloaded products: " + products.size());
    }

    @GetMapping
    public Mono<Map<String, Object>> getAllProducts(
            @RequestParam(value = "search", required = false) String q,
            @RequestParam(value = "limit", required = false) int limit,
            @RequestParam(value = "skip", required = false) int skip) {

        // Preload all products into cache if not already loaded
        preloadProductsIfNeeded();

        // Convert cache to list for filtering and pagination
        List<Map<String, Object>> productList = new ArrayList<>(products.values());

        // If q is present, filter by title (case-insensitive)
        List<Map<String, Object>> filteredList;
        if (q != null && !q.isEmpty()) {
            filteredList = new ArrayList<>();
            for (Map<String, Object> product : productList) {
                String title = (String) product.get("title");
                if (title != null && title.toLowerCase().contains(q.toLowerCase())) {
                    filteredList.add(product);
                }
            }
        } else {
            filteredList = productList;
        }

        int total = filteredList.size();
        // Calculate safe pagination indices
        int fromIndex = Math.max(0, Math.min(skip, total));
        int toIndex = Math.max(fromIndex, Math.min(skip + limit, total));
        List<Map<String, Object>> paged = filteredList.subList(fromIndex, toIndex);

        // Build response map
        Map<String, Object> result = new HashMap<>();
        result.put("products", paged);
        result.put("total", total);
        result.put("limit", limit);
        result.put("skip", skip);

        return Mono.just(result);
    }

    @PutMapping("/{id}/quantity")
    public Mono<Map<String, Object>> updateProductQuantity(@PathVariable int id, @RequestBody Map<String, Object> req) {
        System.out.println("Updating product quantity for ID " + id + " with request: " + req);

        if (!products.containsKey(id)) {
            System.out.println("Product with ID " + id + " not found in cache. Cache size: " + products.size());
        } else {
            System.out.println("Product found in cache: " + products.get(id));
        }

        Map<String, Object> product = products.get(id);
        if (product != null && req.containsKey("quantity")) {
            int currentStock = product.get("stock") instanceof Number ? ((Number) product.get("stock")).intValue() : 0;
            int change = req.get("quantity") instanceof Number ? ((Number) req.get("quantity")).intValue() : 0;
            int newStock = currentStock + change;
            System.out.println("Current stock: " + currentStock + ", Change: -" + change + ", New stock: " + newStock);
            product.put("stock", newStock);
            System.out.println("Updated product in cache: " + products.get(id));
            return Mono.just(product);
        }

        System.out.println("Failed to update: Product not found or 'quantity' not in request.");
        return Mono.empty();
    }
}
