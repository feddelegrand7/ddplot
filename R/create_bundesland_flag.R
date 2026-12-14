# The German Laender whose flags create_bundesland_flag() can draw: the second
# part of their ISO 3166-2 code, name, name in English, and other names it
# accepts (separated by ";"). The drawings live in
# inst/d3/scatterplot/bundeslandflags.js, keyed "de-" + code. Kept ASCII: names
# with umlauts are rebuilt in bundesland_table() with \u escapes.
bundesland_lines <- "
BW|Baden-Wuerttemberg|Baden-Wuerttemberg|bawue;bawu;land baden wuerttemberg;land baden wurttemberg
BY|Bayern|Bavaria|freistaat bayern;free state of bavaria
BE|Berlin|Berlin|land berlin
BB|Brandenburg|Brandenburg|land brandenburg
HB|Bremen|Bremen|freie hansestadt bremen;land bremen
HH|Hamburg|Hamburg|freie und hansestadt hamburg;hansestadt hamburg
HE|Hessen|Hesse|land hessen
MV|Mecklenburg-Vorpommern|Mecklenburg-Western Pomerania|mecklenburg west pomerania;meck pomm;meckpomm;land mecklenburg vorpommern
NI|Niedersachsen|Lower Saxony|nds;land niedersachsen
NW|Nordrhein-Westfalen|North Rhine-Westphalia|nrw;land nordrhein westfalen
RP|Rheinland-Pfalz|Rhineland-Palatinate|rlp;land rheinland pfalz
SL|Saarland|Saarland|
SN|Sachsen|Saxony|freistaat sachsen;free state of saxony
ST|Sachsen-Anhalt|Saxony-Anhalt|lsa;land sachsen anhalt
SH|Schleswig-Holstein|Schleswig-Holstein|land schleswig holstein
TH|Thueringen|Thuringia|freistaat thueringen;freistaat thuringen;free state of thuringia
"

# @noRd
bundesland_table <- function() {
  lines <- strsplit(trimws(bundesland_lines), "\n", fixed = TRUE)[[1]]
  parts <- strsplit(lines, "|", fixed = TRUE)
  field <- function(i) vapply(parts, function(p) if (length(p) >= i) p[i] else "", "")
  tab <- data.frame(
    code = field(1),
    name = field(2),
    name_en = field(3),
    stringsAsFactors = FALSE
  )
  tab$iso <- paste0("DE-", tab$code)
  ascii <- tab$name
  # the umlauts; flag_key() drops them, so "ue", "u" and the umlaut all match
  pretty <- c(BW = "Baden-W\u00fcrttemberg", TH = "Th\u00fcringen")
  hit <- match(names(pretty), tab$code)
  tab$name[hit] <- unname(pretty)
  tab$name_en[tab$code == "BW"] <- pretty[["BW"]]
  aliases <- strsplit(field(4), ";", fixed = TRUE)
  attr(tab, "keys") <- lapply(seq_len(nrow(tab)), function(i) {
    unique(flag_key(c(tab$name[i], ascii[i], tab$name_en[i], tab$code[i], tab$iso[i], aliases[[i]])))
  })
  tab
}

#' List the German states whose flags create_bundesland_flag() can draw
#'
#' @return A data frame with one row per state (Bundesland) and the columns
#'   \code{name} (in German), \code{name_en} (in English) and \code{iso} (the
#'   ISO 3166-2 code, such as \code{"DE-HH"}), sorted by name.
#'
#' @seealso \code{\link{create_bundesland_flag}}
#'
#' @examples
#' flag_bundeslaender()
#'
#' @export
flag_bundeslaender <- function() {
  tab <- bundesland_table()
  attr(tab, "keys") <- NULL
  tab <- tab[order(flag_key(tab$name)), c("name", "name_en", "iso")]
  rownames(tab) <- NULL
  tab
}

# Find the row of a state in bundesland_table() from a name or a code.
# @noRd
bundesland_lookup <- function(bundesland) {
  if (!is.character(bundesland) || length(bundesland) != 1 || is.na(bundesland) ||
      !nzchar(trimws(bundesland))) {
    stop("'bundesland' must be the name of a single German state, such as \"Hamburg\"", call. = FALSE)
  }
  tab <- bundesland_table()
  found <- flag_match(flag_key(bundesland), tab)
  if (!is.null(found$row)) return(tab[found$row, ])
  stop("Unknown Bundesland \"", bundesland, "\".", found$hint,
       " See flag_bundeslaender() for the list of German states.", call. = FALSE)
}

#' Draw the flag of a German state
#'
#' Draws the flag of a German state (Bundesland) as an SVG graphic, in the same
#' way as \code{\link{create_flag}} does for countries: the flag waves gently in
#' the wind and unfurls when it scrolls into view, and it can be drawn still,
#' with a flagpole, rounded corners or a border.
#'
#' The flags of the 16 states are available. Use \code{flag_bundeslaender()} to
#' list them with their codes.
#'
#' The flag is the state flag for general use (Landesflagge), not the one
#' reserved for the authorities (Landesdienstflagge). It carries the coat of
#' arms or an emblem only where the Landesflagge does: in Berlin, Brandenburg,
#' Hamburg, Niedersachsen, Rheinland-Pfalz, Saarland and Sachsen-Anhalt. Bayern
#' has two flags of equal rank, and the one with the white and blue lozenges is
#' drawn. The flags have their usual proportions, and the outlines of the arms
#' are slightly simplified.
#'
#' @section Interactions:
#' \itemize{
#'   \item Hover the flag: the wind picks up.
#'   \item Click the flag: a gust of wind.
#' }
#'
#' @section Shiny:
#' Inside Shiny, with \code{r2d3::d3Output("id")} and \code{r2d3::renderD3()},
#' clicking the flag sets \code{input$id_clicked} to a list with
#' \code{bundesland}, \code{name_en} and \code{iso}.
#'
#' @param bundesland The state: its name in German or in English (case, umlauts
#'   and punctuation are ignored, and common alternatives such as "NRW",
#'   "Meck-Pomm" or "Freistaat Bayern" are accepted) or its ISO 3166-2 code,
#'   with or without the country (e.g. "DE-HH" or "HH").
#' @param title_text Optional. The caption. Defaults to the German name of the
#'   state.
#' @inheritParams create_flag
#'
#' @return An r2d3 htmlwidget.
#'
#' @seealso \code{\link{flag_bundeslaender}}, \code{\link{create_flag}}
#'
#' @examples
#' create_bundesland_flag("Hamburg")
#' create_bundesland_flag("Niedersachsen", pole = TRUE)
#' create_bundesland_flag("NRW", wave = FALSE, border_color = "#ccc")
#' create_bundesland_flag("Bavaria", flag_width = 300, title_text = "Servus!")
#'
#' @export
create_bundesland_flag <- function(
    bundesland,
    flag_width = NULL,
    wave = TRUE,
    wave_strength = 1,
    wave_speed = 1,
    pole = FALSE,
    pole_color = "#8a8f98",
    border_color = NULL,
    border_width = 1,
    corner_radius = 0,
    shadow = TRUE,
    show_title = TRUE,
    title_text = NULL,
    title_color = "#333",
    title_font_size = 16,
    font = "Verdana, Geneva, Tahoma, sans-serif",
    animate = TRUE,
    bg_col = "white",
    width = NULL,
    height = NULL
) {
  if (missing(bundesland)) {
    stop("'bundesland' is missing: give a German state, such as create_bundesland_flag(\"Hamburg\")",
         call. = FALSE)
  }
  state <- bundesland_lookup(bundesland)
  flag_widget(
    scripts = c("flagdata.js", "bundeslandflags.js"),
    code = tolower(state$iso),
    name = state$name,
    clicked = list(bundesland = state$name, name_en = state$name_en, iso = state$iso),
    flag_width = flag_width,
    wave = wave,
    wave_strength = wave_strength,
    wave_speed = wave_speed,
    pole = pole,
    pole_color = pole_color,
    border_color = border_color,
    border_width = border_width,
    corner_radius = corner_radius,
    shadow = shadow,
    show_title = show_title,
    title_text = title_text,
    title_color = title_color,
    title_font_size = title_font_size,
    font = font,
    animate = animate,
    bg_col = bg_col,
    width = width,
    height = height
  )
}
