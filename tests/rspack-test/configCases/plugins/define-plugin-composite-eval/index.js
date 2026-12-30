const sentinel = "intact";
const lang = "en";

it("should not panic when concatenating DefinePlugin wrapped expressions", () => {
	expect(sentinel).toBe("intact");
	expect("/" + PATH).toBe("/prefix-en");
	expect("/" + PATH === "/prefix-en").toBe(true);
	expect("/" + typeof BAR).toBe("/undefined");
	expect(typeof PATH).toBe("string");
	if (typeof PATH !== "string") require("fail");
});

it("should not corrupt module output for DefinePlugin wrapped and template context imports", async () => {
	expect(sentinel).toBe("intact");
	expect((await import(SUB_PATH)).default).toBe("en");
	expect((await import(SUB_PATH + ".js")).default).toBe("en");
	expect((await import("./dir/" + SUFFIX_PATH)).default).toBe("en");
	expect(require(SUB_PATH)).toBe("en");
	expect((await import(TPL_PATH)).default).toBe("en");
	expect(require(STATIC_RAW_TPL)).toBe("en");
});

it("should not corrupt module output for DefinePlugin conditional and array expressions", async () => {
	expect(sentinel).toBe("intact");
	let useEn = true;
	expect(require(COND_PATH)).toBe("en");
	expect((await import(COND_PATH)).default).toBe("en");
	useEn = false;
	expect(require(COND_PATH)).toBe("fr");
	expect(require(CONST_COND_PATH)).toBe("en");

	if (module.hot) {
		module.hot.accept(HMR_DEPS, () => {});
	}
});

it("should not merge wrapped ranges across parentheses in + and concat", async () => {
	expect((await import("./dir/" + ("sub/" + lang))).default).toBe("sub-en");
	expect((await import("./dir/" + (SUB_DIR + lang))).default).toBe("sub-en");
	expect((await import("./dir/" + "sub/".concat(lang))).default).toBe("sub-en");
	expect((await import("./dir/" + ("sub/").concat(lang))).default).toBe(
		"sub-en"
	);
	expect((await import(("./dir/") + "sub/".concat(lang))).default).toBe(
		"sub-en"
	);
	expect((await import(("./dir/" + lang) + ".js")).default).toBe("en");
	expect((await import("./dir/" + lang + ("-a") + ".js")).default).toBe("en-a");
	expect((await import("./dir/" + lang + "-a" + (".js"))).default).toBe("en-a");
	expect((await import(("./dir/" + lang).concat("-a") + ".js")).default).toBe(
		"en-a"
	);
	expect((await import("./dir/".concat(lang, ("."), "js"))).default).toBe("en");
	expect((await import("./dir/".concat(lang, ".", ("js")))).default).toBe("en");
	expect(
		(await import("./dir/" + (true ? "sub/" + lang : "other"))).default
	).toBe("sub-en");
});
