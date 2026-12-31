export type Step = { at: string; title: string; text: string };

/** The guide for each admin page. A step whose part is not on screen is left out. */
export const TOURS: Record<string, Step[]> = {
  "/admin": [
    { at: "menu", title: "Everything is in this menu", text: "Products, orders, your homepage, special deals and all the words on your shop." },
    { at: "todo", title: "Start here each day", text: "New orders and anything else that needs you show up here." },
    { at: "quick", title: "Common jobs", text: "One click takes you straight to the job." },
    { at: "guide", title: "Need this again?", text: "Click here on any page and the guide starts over." },
  ],
  "/admin/homepage": [
    { at: "canvas", title: "This is your homepage", text: "What you see here is what shoppers get. Change it here, then press Save." },
    { at: "headline", title: "The headline bar", text: "Click the words and type. It shows at the top of every page." },
    { at: "block-banners", title: "The big banners", text: "Type straight on the picture. Click the picture to change it, add a banner or change the button." },
    { at: "handle", title: "Drag to rearrange", text: "Hold the dots and drag a section up or down. The eye hides it from the shop." },
    { at: "block-collections", title: "Your collections", text: "Change a name here and it changes on the collection page too." },
    { at: "block-new", title: "Product rows", text: "They fill up by themselves. Click one to choose which products come first." },
    { at: "footer", title: "The bottom of the page", text: "Your support email, social links and the lines about your shop." },
    { at: "panel", title: "Options for each section", text: "Click any section and its options open here. You can also drag the whole order from this list." },
    { at: "screen", title: "Phone or computer", text: "Switch to see how the page looks on each." },
    { at: "save", title: "Save when you are happy", text: "Nothing changes on the shop until you save. Undo takes back a mistake." },
  ],
  "/admin/deals": [
    { at: "deal-products", title: "Pick the products", text: "Choose one product for a big pop-up, or up to four." },
    { at: "deal-preview", title: "See it first", text: "This is the pop-up shoppers get. It updates as you change things." },
    { at: "deal-often", title: "How often it appears", text: "Once a day is a good start. Shoppers who open the deal are not asked again." },
    { at: "deal-on", title: "Turn it on", text: "Switch it on and save. Switch it off any time." },
  ],
  "/admin/collections": [
    { at: "collection-list", title: "Every collection", text: "Green means shoppers can see it. Red means none of its products are in the shop yet. Open one to show its products or change its name and picture." },
    { at: "save", title: "Save names and pictures", text: "Showing a product works straight away. A new name or picture needs Save." },
  ],
  "/admin/products": [
    { at: "add-product", title: "Add a product", text: "Pictures, price, sizes and colours all go in one form." },
    { at: "product-row", title: "Each product", text: "Hide it, edit it, copy it, or make it a special deal. Tick several to put them on sale together." },
  ],
  "/admin/orders": [
    { at: "order-views", title: "Sorted by what is next", text: "New orders wait under New. Each group shows how many are in it." },
    { at: "order-search", title: "Find an order", text: "Search by name, email, order number or product." },
    { at: "order-row", title: "Move it along", text: "Open an order to see the address and items, then press the button for the next step." },
  ],
  "/admin/words": [
    { at: "words-tabs", title: "All the other words", text: "Questions, contact details and your information pages are here." },
    { at: "save", title: "Save to publish", text: "Shoppers see your new words as soon as you save." },
  ],
};
