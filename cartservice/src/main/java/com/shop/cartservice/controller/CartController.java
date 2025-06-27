package com.shop.cartservice.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/cart")
public class CartController {
    @Autowired
    private ProductController productController;
    private List<Map<String, Object>> cartItems = new ArrayList<>();

    @GetMapping
    public List<Map<String, Object>> getCart() {
        return cartItems;
    }

    @PostMapping
    public String addItemToCart(@RequestBody Map<String, Object> item) {
        System.out.println("Adding item to cart: " + item);
        Object id = item.get("id");
        Object qtyObj = item.get("quantity");
        int qtyToAdd = qtyObj instanceof Number ? ((Number) qtyObj).intValue() : 1;

        boolean found = false;
        for (Map<String, Object> cartItem : cartItems) {
            if (Objects.equals(cartItem.get("id"), id)) {
                System.out.println("Item already exists in cart, updating quantity");
                Object existingQtyObj = cartItem.get("quantity");
                System.out.println("Existing quantity object: " + existingQtyObj);
                int existingQty = existingQtyObj instanceof Number ? ((Number) existingQtyObj).intValue() : 0;
                System.out.println("Existing quantity: " + existingQty + ", Adding quantity: " + qtyToAdd);
                cartItem.put("quantity", existingQty + qtyToAdd);
                found = true;
                break;
            }
        }
        if (!found) {
            cartItems.add(item);
        }
        return "Item added to cart";
    }

    @PutMapping("/{id}")
    public String updateItemQuantity(@PathVariable int id, @RequestBody Map<String, Object> req) {
        System.out.println("Updating item at index " + id + " with quantity " + req.get("quantity"));
        for (Map<String, Object> item : cartItems) {
            if (Objects.equals(item.get("id"), id)) {
                item.put("quantity", req.get("quantity"));
                return "Item quantity updated";
            }
        }
        return "Invalid id";
    }

    @DeleteMapping("/{id}")
    public String deleteItem(@PathVariable int id) {
        for (Map<String, Object> item : cartItems) {
            if (Objects.equals(item.get("id"), id)) {
                cartItems.remove(item);
                return "Item removed from cart";
            }
        }
        return "Invalid id";
    }

    @PostMapping("/checkout")
    public Map<String, Object> checkout(@RequestBody Map<String, Object> orderInfo) {
        // Update product quantities
        for (Map<String, Object> cartItem : cartItems) {
            int productId = (int) cartItem.get("id");
            int quantity = (int) cartItem.get("quantity");
            // Decrease product quantity (you may need to fetch current quantity first)
            Map<String, Object> req = new HashMap<>();
            req.put("quantity", -quantity); // negative to decrease
            productController.updateProductQuantity(productId, req).subscribe();
        }
        Map<String, Object> result = new HashMap<>();
        result.put("message", "Checkout successful");
        result.put("orderInfo", orderInfo);
        cartItems.clear();
        return result;
    }
}
