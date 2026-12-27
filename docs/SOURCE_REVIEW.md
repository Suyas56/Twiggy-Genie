# Frontend and test review inventory

Compared with the pinned public revision `3e12cab8a4e73fae795acdda20c3de062c993f4d`. Equal means identical bytes at the same path after CRLF normalization. Different or absent can include shared blocks. Neither result establishes authorship. Read means a source read recorded in the rebuild ledger, including prior passes. Pending means a complete manual read is outstanding. Counts cover web/src and tests only.

| Path | Lines | Snapshot | Manual read |
|---|---:|---|---|
| [web/src/api/client.ts](../web/src/api/client.ts) | 255 | Different or absent | Read |
| [web/src/api/group-client.ts](../web/src/api/group-client.ts) | 227 | Different or absent | Read |
| [web/src/api/group-stream.ts](../web/src/api/group-stream.ts) | 184 | Different or absent | Read |
| [web/src/api/order-history.ts](../web/src/api/order-history.ts) | 40 | Equal | Read |
| [web/src/api/order-stream.ts](../web/src/api/order-stream.ts) | 379 | Equal | Read |
| [web/src/api/sse.ts](../web/src/api/sse.ts) | 137 | Equal | Read |
| [web/src/App.tsx](../web/src/App.tsx) | 1685 | Equal | Pending |
| [web/src/components/auth/AuthView.tsx](../web/src/components/auth/AuthView.tsx) | 363 | Different or absent | Read |
| [web/src/components/basket/BasketDetails.tsx](../web/src/components/basket/BasketDetails.tsx) | 25 | Different or absent | Read |
| [web/src/components/basket/BasketPanel.tsx](../web/src/components/basket/BasketPanel.tsx) | 249 | Different or absent | Read |
| [web/src/components/chat/ActiveChatView.tsx](../web/src/components/chat/ActiveChatView.tsx) | 71 | Different or absent | Read |
| [web/src/components/chat/ChatComposer.tsx](../web/src/components/chat/ChatComposer.tsx) | 273 | Equal | Read |
| [web/src/components/chat/ChatMessage.tsx](../web/src/components/chat/ChatMessage.tsx) | 437 | Equal | Read |
| [web/src/components/chat/ConstraintsStrip.tsx](../web/src/components/chat/ConstraintsStrip.tsx) | 126 | Equal | Read |
| [web/src/components/chat/DishSuggestionCard.tsx](../web/src/components/chat/DishSuggestionCard.tsx) | 48 | Different or absent | Read |
| [web/src/components/chat/PreviewCard.tsx](../web/src/components/chat/PreviewCard.tsx) | 163 | Different or absent | Read |
| [web/src/components/chat/ToolTrace.tsx](../web/src/components/chat/ToolTrace.tsx) | 72 | Different or absent | Read |
| [web/src/components/chat/WelcomeView.tsx](../web/src/components/chat/WelcomeView.tsx) | 161 | Different or absent | Read |
| [web/src/components/explore/ExploreView.tsx](../web/src/components/explore/ExploreView.tsx) | 459 | Different or absent | Read |
| [web/src/components/groups/GroupCreateForm.tsx](../web/src/components/groups/GroupCreateForm.tsx) | 190 | Different or absent | Read |
| [web/src/components/groups/GroupJoinCard.tsx](../web/src/components/groups/GroupJoinCard.tsx) | 48 | Equal | Read |
| [web/src/components/groups/GroupOrdersView.tsx](../web/src/components/groups/GroupOrdersView.tsx) | 299 | Different or absent | Read |
| [web/src/components/groups/GroupWorkspace.tsx](../web/src/components/groups/GroupWorkspace.tsx) | 878 | Different or absent | Read |
| [web/src/components/layout/AppHeader.tsx](../web/src/components/layout/AppHeader.tsx) | 94 | Equal | Read |
| [web/src/components/layout/MobileDrawer.tsx](../web/src/components/layout/MobileDrawer.tsx) | 68 | Different or absent | Read |
| [web/src/components/layout/Sidebar.tsx](../web/src/components/layout/Sidebar.tsx) | 194 | Different or absent | Read |
| [web/src/components/orders/DeliveryCelebration.tsx](../web/src/components/orders/DeliveryCelebration.tsx) | 190 | Equal | Read |
| [web/src/components/orders/OrdersView.tsx](../web/src/components/orders/OrdersView.tsx) | 366 | Different or absent | Read |
| [web/src/components/orders/OrderTrackingCard.tsx](../web/src/components/orders/OrderTrackingCard.tsx) | 241 | Equal | Read |
| [web/src/components/profile/PreferencesView.tsx](../web/src/components/profile/PreferencesView.tsx) | 357 | Equal | Read |
| [web/src/components/ui/Badge.tsx](../web/src/components/ui/Badge.tsx) | 14 | Equal | Read |
| [web/src/components/ui/BrandMark.tsx](../web/src/components/ui/BrandMark.tsx) | 10 | Different or absent | Read |
| [web/src/components/ui/Button.tsx](../web/src/components/ui/Button.tsx) | 34 | Equal | Read |
| [web/src/components/ui/Card.tsx](../web/src/components/ui/Card.tsx) | 12 | Equal | Read |
| [web/src/components/ui/FoodArt.tsx](../web/src/components/ui/FoodArt.tsx) | 7 | Different or absent | Read |
| [web/src/components/ui/index.ts](../web/src/components/ui/index.ts) | 6 | Equal | Read |
| [web/src/components/ui/Input.tsx](../web/src/components/ui/Input.tsx) | 39 | Equal | Read |
| [web/src/components/ui/Mascot.tsx](../web/src/components/ui/Mascot.tsx) | 5 | Different or absent | Read |
| [web/src/main.tsx](../web/src/main.tsx) | 15 | Different or absent | Read |
| [web/src/styles/components.css](../web/src/styles/components.css) | 2604 | Different or absent | Pending |
| [web/src/styles/global.css](../web/src/styles/global.css) | 111 | Equal | Read |
| [web/src/styles/group.css](../web/src/styles/group.css) | 253 | Equal | Read |
| [web/src/styles/layout.css](../web/src/styles/layout.css) | 430 | Equal | Read |
| [web/src/styles/supper.css](../web/src/styles/supper.css) | 206 | Different or absent | Pending |
| [web/src/styles/tokens.css](../web/src/styles/tokens.css) | 64 | Equal | Read |
| [web/src/types/contracts.ts](../web/src/types/contracts.ts) | 125 | Equal | Read |
| [web/src/utils/activity.ts](../web/src/utils/activity.ts) | 56 | Different or absent | Read |
| [web/src/utils/format.ts](../web/src/utils/format.ts) | 91 | Equal | Read |
| [web/src/utils/group-invite.ts](../web/src/utils/group-invite.ts) | 23 | Equal | Read |
| [web/src/utils/preview-clock.ts](../web/src/utils/preview-clock.ts) | 9 | Different or absent | Read |
| [web/src/utils/split.ts](../web/src/utils/split.ts) | 7 | Different or absent | Read |
| [web/src/voice/speech.ts](../web/src/voice/speech.ts) | 1056 | Equal | Pending |
| [web/src/voice/useVoiceControls.ts](../web/src/voice/useVoiceControls.ts) | 162 | Equal | Read |
| [tests/activity.test.ts](../tests/activity.test.ts) | 35 | Different or absent | Read |
| [tests/chat.integration.ts](../tests/chat.integration.ts) | 1075 | Different or absent | Pending |
| [tests/checkout.test.ts](../tests/checkout.test.ts) | 50 | Different or absent | Read |
| [tests/commerce.test.ts](../tests/commerce.test.ts) | 63 | Different or absent | Read |
| [tests/context.integration.ts](../tests/context.integration.ts) | 306 | Equal | Read |
| [tests/context.test.ts](../tests/context.test.ts) | 406 | Different or absent | Read |
| [tests/frontend-serving.test.ts](../tests/frontend-serving.test.ts) | 215 | Equal | Read |
| [tests/frontend.test.ts](../tests/frontend.test.ts) | 129 | Different or absent | Read |
| [tests/genie-hinglish.integration.ts](../tests/genie-hinglish.integration.ts) | 169 | Different or absent | Read |
| [tests/genie-hinglish.test.ts](../tests/genie-hinglish.test.ts) | 511 | Equal | Pending |
| [tests/genie-intent.integration.ts](../tests/genie-intent.integration.ts) | 376 | Different or absent | Read |
| [tests/genie-intent.test.ts](../tests/genie-intent.test.ts) | 426 | Equal | Pending |
| [tests/genie-language.test.ts](../tests/genie-language.test.ts) | 231 | Equal | Read |
| [tests/genie-preferences.test.ts](../tests/genie-preferences.test.ts) | 46 | Equal | Read |
| [tests/genie-provider.test.ts](../tests/genie-provider.test.ts) | 140 | Equal | Read |
| [tests/genie.integration.ts](../tests/genie.integration.ts) | 900 | Different or absent | Pending |
| [tests/group-basket.integration.ts](../tests/group-basket.integration.ts) | 375 | Different or absent | Read |
| [tests/group-checkout.integration.ts](../tests/group-checkout.integration.ts) | 738 | Different or absent | Read |
| [tests/group-frontend.test.ts](../tests/group-frontend.test.ts) | 70 | Different or absent | Read |
| [tests/group.integration.ts](../tests/group.integration.ts) | 442 | Different or absent | Read |
| [tests/group.test.ts](../tests/group.test.ts) | 230 | Equal | Read |
| [tests/http.test.ts](../tests/http.test.ts) | 76 | Equal | Read |
| [tests/local.test.ts](../tests/local.test.ts) | 56 | Different or absent | Read |
| [tests/mcp.integration.ts](../tests/mcp.integration.ts) | 675 | Different or absent | Pending |
| [tests/order-events.integration.ts](../tests/order-events.integration.ts) | 405 | Equal | Read |
| [tests/order-events.test.ts](../tests/order-events.test.ts) | 325 | Equal | Read |
| [tests/policy.test.ts](../tests/policy.test.ts) | 93 | Different or absent | Read |
| [tests/postgres.integration.ts](../tests/postgres.integration.ts) | 1143 | Different or absent | Pending |
| [tests/test-database.ts](../tests/test-database.ts) | 24 | Equal | Read |
| [tests/startup.test.ts](../tests/startup.test.ts) | 41 | Different or absent | Read |
| [tests/voice-speech.test.ts](../tests/voice-speech.test.ts) | 731 | Equal | Pending |
