package com.coresync.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * 静态资源配置
 * 让 /login 自动映射到 login.html，/dashboard 自动映射到 dashboard.html
 * 支持 Next.js 静态导出后的无后缀 URL 访问
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath,
                                                   Resource location) throws IOException {
                        // 先尝试直接匹配
                        Resource resource = location.createRelative(resourcePath);
                        if (resource.exists() && resource.isReadable()) {
                            return resource;
                        }
                        // 如果无后缀，尝试加 .html
                        if (!resourcePath.contains(".")) {
                            Resource htmlResource = location.createRelative(resourcePath + ".html");
                            if (htmlResource.exists() && htmlResource.isReadable()) {
                                return htmlResource;
                            }
                        }
                        // 最终回退到 index.html（SPA 模式）
                        return location.createRelative("index.html");
                    }
                });
    }
}
